import {
  clampMovementDistanceRatio,
  CLASS_DEFS,
  computePlayerStats,
  DAMAGE_SKINS,
  distanceToPortal,
  ELITE_AFFIX_META,
  EMOTE_DEFS,
  FARM_SEED_DEFS,
  findFacingTargetMonster,
  RANCH_ANIMAL_DEFS,
  getActiveSpellMutatorId,
  getCookingStationTier,
  getEquippedSkillingTool,
  getNpcQuestMarkerDetail,
  getPlayerJobTier,
  getPortalRect,
  getPortalSignpostPos,
  getSkillRank,
  getSmithingStationMeta,
  getTownBoardReadyCount,
  getZoneSignpostTheme,
  hasQuestUnlock,
  isAimableMovementSpell,
  isBuildingInteriorZone,
  isIndoorCookingStation,
  isTutorialZoneId,
  ITEM_TEMPLATES,
  TOWN_QUEST_BOARDS,
  ZONE_METADATA,
  isBoxWalkable,
  meetsLootRarityFilter,
  MINING_ORE_TIERS,
  MOUNT_DEFS,
  moveContinuous,
  PLAYER_SPEED_TILES_PER_SEC,
  RARITY_TABLE,
  resolveEffectiveSpellGeometry,
  SPELLS,
  THIRD_JOB_DEFS,
  WORLD_MAP_ZONE_MAP,
  type ActiveCombatAction,
  type ChatMessage,
  type CombatEffectEvent,
  type EmoteId,
  type GroundLoot,
  type MonsterState,
  type NpcQuestMarkerDetail,
  type NpcState,
  type ObeliskState,
  type Rarity,
  type PetId,
  type PlayerState,
  type PortalState,
  type PqBonusChestState,
  type ProjectileState,
  type PublicPlayer,
  type QuestPropSnapshot,
  type ResourceNodeState,
  type ShrineState,
  type SignpostTheme,
  type TileType,
  getArchwayGeometry,
  isArchwayPropKind,
  type ZoneMapData,
  type ZoneSnapshot
} from '@lutik/shared';
import { drawArchwayOverhead, drawArchwayPillars } from './archwayRenderer';
import { renderBuildingInteriorArchitecture } from './interiorArchitecture';
import {
  classifyLevelUpCelebration,
  drawLevelUpGroundPass,
  drawLevelUpOverheadPass,
  hashCelebrationSeed,
  type ActiveLevelUpCelebration
} from './levelUpCelebration';
import { resolveGatherSwingVisual, type WoodcutSwingVisual } from './woodcutAnimation';
import {
  drawLivingActivityMicroFx,
  getLivingActorsForZone,
  getLivingSanctuaryPetsForZone
} from './livingTownAndInteriors';
import {
  drawAnvilWorkpieceOverlay,
  drawCampfirePrepBlock,
  drawCauldronGroundAndProps,
  drawCompactKitchenServingShelf,
  drawForgeArchitecture,
  drawForgeGround,
  drawKitchenArchitecture,
  drawKitchenGround,
  drawMoltenMoldGlowOverlay,
  drawQuarryArmorStake,
  drawQuarryIngotMoldBench,
  drawRuneAltarGroundAndProps,
  getCauldronStationAnchors,
  getForgeLabelLiftPx,
  getForgeStationAnchors,
  getKitchenLabelLiftPx,
  getRuneAltarStationAnchors,
  resolveCauldronStationTheme,
  resolveForgeStationTheme,
  resolveKitchenStationTheme,
  resolveRuneAltarStationTheme
} from './craftingStationArt';
import { audio } from './audio';
import { CombatActionPredictor, MovementReconciler, applySmoothReconciliation } from './prediction';
import {
  isConstrainedMobileDevice,
  lruSetCanvas,
  registerSharpCanvasReleaser,
  trimCanvasMap
} from './canvasMemory';
import {
  CHARACTER_SPRITE_BODY_SIZE,
  CHARACTER_SPRITE_PAD,
  PLAYER_WALK_POSES,
  equipmentMapToAppearance,
  getCharacterSprite,
  getFullCharacterSprite,
  getSkillingHandAnchor,
  isSkillingPose,
  quantizeAimDeg,
  trimCharacterSpriteCaches,
  type CharacterPose
} from './characterSprites';
import {
  facing8ToView5,
  updateEntityFacingTracker,
  type EntityFacingTracker,
  type Facing8
} from './directionalFacing';
import {
  getRawPrepSpriteId,
  isGrandKitchenNode,
  resolveCookingSpectacle,
  type CookingSpectacleFrame
} from './cookingSpectacle';
import {
  resolveSmithingSpectacle,
  SMITHING_WALK_SPEED_INDOOR,
  SMITHING_WALK_SPEED_OUTDOOR,
  type SmithingSpectacleFrame
} from './smithingSpectacle';
import {
  computeCauldronStirGeometry,
  HERBLORE_WALK_SPEED,
  resolveHerbloreSpectacle,
  type HerbloreSpectacleFrame
} from './herbloreSpectacle';
import {
  resolveRunecraftingSpectacle,
  RUNECRAFTING_WALK_SPEED,
  type RunecraftingSpectacleFrame
} from './runecraftingSpectacle';
import {
  resolveFishingWaterVisualTarget,
  shouldShowFishingSpotLabel,
  type FishingVisualSnapshot
} from './fishingAnimation';
import { drawPlayerFishingPass } from './fishingRenderer';
import {
  buildZoneWaterFishEcosystem,
  drawWaterFishEcosystem,
  stepWaterFishEcosystem,
  type WaterFishDisturbance,
  type WaterFishEcosystem
} from './waterFishEcosystem';
import { getItemSpriteCanvas } from './itemSprites';
import {
  clampCameraPosition,
  computeFixedMinimapBox,
  computeOffscreenCompassPointer,
  computeResourceLabelAlpha,
  type HudAvoidRect
} from './layoutMode';
import {
  getDirectionalMonsterHitFlash,
  getDirectionalMonsterSprite,
  trimMonsterDirectionalCaches,
  type MonsterWalkFrame
} from './monsterDirectionalSprites';
import {
  computePaddedStageCrop,
  computeTerrainPreScale,
  enableSharpSmoothing,
  getSharp2xSprite,
  type StageCropRect
} from './sharpPixel';
import {
  getEmoteSpriteCanvas,
  getMountSeatLayout,
  getMountSpriteCanvas,
  trimMountSpriteCaches,
  type MountStrideFrame
} from './mountSprites';
import {
  getBeaconVerticalOffsetTiles,
  resolveActiveNavigationBeacon,
  type NavigationBeacon
} from './navigation';
import {
  getPetSpriteCanvas,
  resolvePetRenderState,
  resolvePetSpriteView,
  stepPetTrailState,
  trimPetSpriteCache,
  type PetFacingDir,
  type PetTrailState
} from './petSprites';
import { BUILDING_BASE_PAD_PX, BUILDING_EAVE_PAD_TILES } from './buildingSprites';
import {
  buildBuildingFootprintGroundMap,
  buildOrganicTerrainImageData,
  isArchitecturalOverlayTile,
  type OrganicStoneStyle
} from './organicTerrain';
import { hash2d } from './pixelArt';
import {
  getZoneBuildings,
  INTERIOR_PROPS,
  VALENHOLD_PROPS,
  type WorldPropPlacement
} from './scenery';
import type { NpcPose, SpriteAtlas } from './sprites';
import type { EdgeOverlaySet } from './tiles';
import { getNpcRoleIconKey, getPixelIconCanvas, type PixelIconKey } from './ui/pixelIcons';

/**
 * Only monsters with wings or magical levitation should hover above the terrain.
 * Every other creature, rock, and skilling structure sits flush on the ground plane!
 */
export const FLOATING_MONSTER_SPRITES = new Set<string>([
  'imp',
  'djinn',
  'wyrm',
  'boss_lich',
  'belfry_chronomancer',
  'boss_horologium',
  'wb_glacier_leviathan',
  'wb_caldera_wyrm'
]);

export function isFloatingMonsterSprite(spriteKey: string): boolean {
  const base = spriteKey.replace(/_(attack|charge|slam|crawl_\d+|windup|stance)$/, '');
  return FLOATING_MONSTER_SPRITES.has(base);
}

export interface SpriteGroundMetrics {
  /** (lowestOpaqueRow + 1) / height — aligns exact bottom solid pixel flush onto groundY */
  bottomFrac: number;
  /** Half-width of the grounded base footprint as a fraction of sprite width (0.15..0.5) */
  baseHalfWFrac: number;
}

const spriteGroundMetricsCache = new WeakMap<HTMLCanvasElement, SpriteGroundMetrics>();

export function getSpriteGroundMetrics(img: HTMLCanvasElement): SpriteGroundMetrics {
  const cached = spriteGroundMetricsCache.get(img);
  if (cached) return cached;

  const fallback: SpriteGroundMetrics = { bottomFrac: 0.96, baseHalfWFrac: 0.36 };
  const w = img.width;
  const h = img.height;
  if (w <= 0 || h <= 0) return fallback;

  try {
    const ctx = img.getContext('2d');
    if (!ctx) return fallback;
    const data = ctx.getImageData(0, 0, w, h).data;
    let bottomRow = -1;
    for (let y = h - 1; y >= 0; y--) {
      const rowOff = y * w * 4;
      for (let x = 0; x < w; x++) {
        if (data[rowOff + x * 4 + 3] >= 24) {
          bottomRow = y;
          break;
        }
      }
      if (bottomRow >= 0) break;
    }
    if (bottomRow < 0) return fallback;

    let minX = w;
    let maxX = -1;
    const scanTop = Math.max(0, bottomRow - 2);
    for (let y = scanTop; y <= bottomRow; y++) {
      const rowOff = y * w * 4;
      for (let x = 0; x < w; x++) {
        if (data[rowOff + x * 4 + 3] >= 24) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
        }
      }
    }
    const spanPx = maxX >= minX ? maxX - minX + 1 : w * 0.68;
    const metrics: SpriteGroundMetrics = {
      bottomFrac: (bottomRow + 1) / h,
      baseHalfWFrac: Math.max(0.18, Math.min(0.49, (spanPx * 0.5) / w))
    };
    spriteGroundMetricsCache.set(img, metrics);
    return metrics;
  } catch {
    return fallback;
  }
}

interface CombatActionVisual {
  pose: CharacterPose;
  offX: number;
  offY: number;
  spinFlip?: boolean;
  overlay?:
    | 'circle_salute'
    | 'circle_plunge'
    | 'focus'
    | 'mage_gather'
    | 'mage_release'
    | 'mage_channel'
    | 'aegis_glint'
    | 'mend_halo'
    | 'taunt_sparks'
    | 'war_cry_banner'
    | 'smite_halo'
    | 'sanctuary_wings'
    | 'purify_sun'
    | 'frenzy_rage'
    | 'whirl_cyclone'
    | 'rend_slag';
  mutatorId?: string;
  progress: number;
  bowDrawFill?: number;
  bowReleaseFlash?: number;
}

function resolveCombatActionVisual(
  action: ActiveCombatAction,
  serverNow: number,
  aimDirX: number,
  aimDirY: number
): CombatActionVisual {
  const elapsed = Math.max(0, serverNow - action.startedAt);
  const totalDur = Math.max(1, action.endsAt - action.startedAt);
  const progress = Math.min(1, elapsed / totalDur);
  const inWindup = elapsed < action.windupMs;
  const mutatorId = action.mutatorId;
  const len = Math.hypot(aimDirX, aimDirY);
  const dirX = len > 0.05 ? aimDirX / len : 1;
  const dirY = len > 0.05 ? aimDirY / len : 0;
  const lunge = (dist: number, extraY = 0) => ({
    offX: Math.round(dirX * dist),
    offY: Math.round(dirY * dist + extraY)
  });

  switch (action.kind) {
    case 'punch_jab': {
      // Unarmed Hit 1: Snappy lead-hand left jab from high boxer guard!
      if (inWindup) {
        return { pose: 'punch_windup', ...lunge(-2, 1), progress };
      }
      const postT = (elapsed - action.windupMs) / Math.max(1, totalDur - action.windupMs);
      if (postT < 0.65) {
        return { pose: 'punch_jab', ...lunge(postT < 0.35 ? 6 : 4), progress };
      }
      return { pose: 'punch_windup', ...lunge(1), progress };
    }
    case 'punch_cross': {
      // Unarmed Hit 2: Torso-twisting straight rear-hand power cross!
      if (inWindup) {
        return { pose: 'punch_windup', ...lunge(-3, 1), progress };
      }
      const postT = (elapsed - action.windupMs) / Math.max(1, totalDur - action.windupMs);
      if (postT < 0.7) {
        return { pose: 'punch_cross', ...lunge(postT < 0.38 ? 8 : 5), progress };
      }
      return { pose: 'punch_windup', ...lunge(2), progress };
    }
    case 'punch_uppercut': {
      // Unarmed Hit 3: Dip low -> explosive rising chin-level uppercut finisher!
      if (inWindup) {
        return { pose: 'punch_windup', ...lunge(-3, 2), progress };
      }
      const postT = (elapsed - action.windupMs) / Math.max(1, totalDur - action.windupMs);
      if (postT < 0.74) {
        const liftY = postT < 0.45 ? -4 : -2;
        return { pose: 'punch_uppercut', ...lunge(postT < 0.42 ? 9 : 6, liftY), progress };
      }
      return { pose: 'punch_windup', ...lunge(2), progress };
    }
    case 'swipe_l': {
      // 4-beat forehand cut: high rear-shoulder coil -> snappy horizontal mid-arc -> low follow-through!
      if (inWindup) {
        return { pose: 'windup_fore', ...lunge(-3), progress };
      }
      const postT = (elapsed - action.windupMs) / Math.max(1, totalDur - action.windupMs);
      if (postT < 0.38) {
        return { pose: 'slash_mid_fore', ...lunge(5), progress };
      }
      return {
        pose: 'slash_fore',
        ...lunge(postT < 0.72 ? 6 : 3, postT < 0.65 ? 1 : 0),
        progress
      };
    }
    case 'swipe_r': {
      // 4-beat rising return cut: low front-hip coil -> upward mid-arc rip -> high follow-through!
      if (inWindup) {
        return { pose: 'windup_back', ...lunge(-2, 1), progress };
      }
      const postT = (elapsed - action.windupMs) / Math.max(1, totalDur - action.windupMs);
      if (postT < 0.38) {
        return { pose: 'slash_mid_back', ...lunge(5), progress };
      }
      return {
        pose: 'slash_back',
        ...lunge(postT < 0.72 ? 6 : 3, postT < 0.65 ? -1 : 0),
        progress
      };
    }
    case 'poke': {
      // Heavy finisher thrust: deep chest coil -> explosive straight forward lunge -> level retract!
      if (inWindup) {
        return { pose: 'poke_coil', ...lunge(-4, 1), progress };
      }
      const postT = (elapsed - action.windupMs) / Math.max(1, totalDur - action.windupMs);
      if (postT < 0.74) {
        return { pose: 'poke_thrust', ...lunge(postT < 0.42 ? 10 : 7), progress };
      }
      return { pose: 'poke_coil', ...lunge(2), progress };
    }
    case 'paladin_cut': {
      // Paladin Hit 1: Noble shield-backed golden broadsword cut!
      if (inWindup) {
        return { pose: 'aegis_draw', ...lunge(-3), overlay: 'aegis_glint', progress };
      }
      const postT = (elapsed - action.windupMs) / Math.max(1, totalDur - action.windupMs);
      if (postT < 0.4) {
        return { pose: 'slash_mid_fore', ...lunge(6), overlay: 'aegis_glint', progress };
      }
      return { pose: 'aegis_release', ...lunge(postT < 0.74 ? 7 : 3), progress };
    }
    case 'paladin_shield_bash': {
      // Paladin Hit 2: Armored forward Shield Bash! Brace back -> drive tower shield straight forward!
      if (inWindup) {
        return { pose: 'block', ...lunge(-3, 1), overlay: 'taunt_sparks', progress };
      }
      const postT = (elapsed - action.windupMs) / Math.max(1, totalDur - action.windupMs);
      if (postT < 0.7) {
        return { pose: 'block', ...lunge(postT < 0.38 ? 10 : 7, -1), overlay: 'taunt_sparks', progress };
      }
      return { pose: 'aegis_draw', ...lunge(2), progress };
    }
    case 'paladin_sun_chop': {
      // Paladin Hit 3: Radiant overhead Sun-Chop! Holy hop -> blazing mid-arc -> crashing sunbeam blade slam!
      if (inWindup) {
        const liftT = Math.min(1, elapsed / Math.max(1, action.windupMs));
        const jumpPx = Math.round(Math.sin(liftT * Math.PI) * 8 + 2);
        return { pose: 'smite_call', ...lunge(-1, -jumpPx), overlay: 'smite_halo', progress };
      }
      const postT = (elapsed - action.windupMs) / Math.max(1, totalDur - action.windupMs);
      if (postT < 0.26) {
        return { pose: 'slash_mid_fore', ...lunge(7), overlay: 'smite_halo', progress };
      }
      return {
        pose: 'smite_strike',
        ...lunge(postT < 0.68 ? 8 : 4, postT < 0.68 ? 2 : 0),
        overlay: 'smite_halo',
        progress
      };
    }
    case 'zerk_wide_rip': {
      // Berserker Hit 1: Heavy two-handed Greataxe sweeping rip across 3 targets!
      if (inWindup) {
        return { pose: 'rend_heave', ...lunge(-5, 1), overlay: 'rend_slag', progress };
      }
      const postT = (elapsed - action.windupMs) / Math.max(1, totalDur - action.windupMs);
      if (postT < 0.4) {
        return { pose: 'slash_mid_fore', ...lunge(8), overlay: 'rend_slag', progress };
      }
      return { pose: 'slash_fore', ...lunge(postT < 0.74 ? 9 : 4, 1), progress };
    }
    case 'zerk_heavy_chop': {
      // Berserker Hit 2: Brutal 3-beat overhead Greataxe execution slam!
      if (inWindup) {
        const heaveT = Math.min(1, elapsed / Math.max(1, action.windupMs));
        const liftPx = Math.round(Math.sin(heaveT * Math.PI) * 7 + 2);
        return { pose: 'bonk_leap', ...lunge(-3, -liftPx), overlay: 'rend_slag', progress };
      }
      const postT = (elapsed - action.windupMs) / Math.max(1, totalDur - action.windupMs);
      if (postT < 0.28) {
        return { pose: 'slash_mid_fore', ...lunge(8), overlay: 'rend_slag', progress };
      }
      return {
        pose: 'rend_rip',
        ...lunge(postT < 0.7 ? 10 : 5, postT < 0.7 ? 2 : 0),
        overlay: 'rend_slag',
        progress
      };
    }
    case 'lance_flurry': {
      // Spammable Skill (0 MP): Lightning-fast piercing spear-jab lunge + crisp level retract!
      if (inWindup) {
        return { pose: 'poke_coil', ...lunge(-3, 1), progress };
      }
      const postT = (elapsed - action.windupMs) / Math.max(1, totalDur - action.windupMs);
      if (postT < 0.68) {
        return { pose: 'poke_thrust', ...lunge(postT < 0.42 ? 10 : 6), progress };
      }
      return { pose: 'poke_coil', ...lunge(2), progress };
    }
    case 'crushing_breaker': {
      // Spammable Skill (4 MP): Weighty 3-beat overhead ground-cracking breaker slam!
      if (inWindup) {
        const leapT = Math.min(1, elapsed / Math.max(1, action.windupMs));
        const liftPx = Math.round(Math.sin(leapT * Math.PI) * 11 + 3);
        return { pose: 'bonk_leap', ...lunge(1, -liftPx), progress };
      }
      const postT = (elapsed - action.windupMs) / Math.max(1, totalDur - action.windupMs);
      if (postT < 0.26) {
        return { pose: 'slash_mid_fore', ...lunge(7), progress };
      }
      return {
        pose: 'bonk_slam',
        ...lunge(postT < 0.7 ? 8 : 4, postT < 0.7 ? 2 : 0),
        progress
      };
    }
    case 'bash': {
      if (inWindup) {
        return { pose: 'windup_fore', ...lunge(-3, -2), progress };
      }
      const postT = (elapsed - action.windupMs) / Math.max(1, totalDur - action.windupMs);
      if (postT < 0.36) {
        return { pose: 'slash_mid_fore', ...lunge(5), progress };
      }
      return { pose: 'slash_fore', ...lunge(6, 1), progress };
    }
    case 'bash_spin': {
      // Beginner Wild Swing (Spin mutator): full 360-degree starter spin!
      if (progress < 0.22) return { pose: 'windup_fore', ...lunge(-2), progress };
      if (progress < 0.48) return { pose: 'slash_mid_fore', ...lunge(4), progress };
      if (progress < 0.74) return { pose: 'spin_back', offX: 0, offY: -1, progress };
      return { pose: 'slash_back', ...lunge(3), progress };
    }
    case 'bonk': {
      if (inWindup) {
        const leapT = Math.min(1, elapsed / Math.max(1, action.windupMs));
        const jumpPx = Math.round(Math.sin(leapT * Math.PI) * 14 + 3);
        return { pose: 'bonk_leap', ...lunge(2, -jumpPx), progress };
      }
      const postT = (elapsed - action.windupMs) / Math.max(1, totalDur - action.windupMs);
      if (postT < 0.26) {
        return { pose: 'slash_mid_fore', ...lunge(5), progress };
      }
      return {
        pose: 'bonk_slam',
        ...lunge(5, progress < 0.7 ? 2 : 0),
        progress
      };
    }
    case 'cleave':
      if (mutatorId === 'kn_mut_cleave_whirl') {
        // Whirl mutator explicitly unlocks the full 360-degree spinning whirlwind!
        if (progress < 0.18) return { pose: 'windup_fore', ...lunge(-3), mutatorId, progress };
        if (progress < 0.36) return { pose: 'slash_mid_fore', ...lunge(4), mutatorId, progress };
        if (progress < 0.56) return { pose: 'spin_back', offX: 0, offY: -1, mutatorId, progress };
        if (progress < 0.76) return { pose: 'slash_mid_back', ...lunge(-3), spinFlip: true, mutatorId, progress };
        return { pose: 'slash_back', ...lunge(4), mutatorId, progress };
      }
      if (mutatorId === 'kn_mut_cleave_leech') {
        // Bloodletter mutator: fierce double frontal X-cross cleave (left sweep -> right return sweep!)
        if (progress < 0.18) return { pose: 'windup_fore', ...lunge(-3), mutatorId, progress };
        if (progress < 0.38) return { pose: 'slash_mid_fore', ...lunge(6), mutatorId, progress };
        if (progress < 0.54) return { pose: 'slash_fore', ...lunge(5, 1), mutatorId, progress };
        if (progress < 0.78) return { pose: 'slash_mid_back', ...lunge(7), mutatorId, progress };
        return { pose: 'slash_back', ...lunge(4, -1), mutatorId, progress };
      }
      // Base Radiant Cleave: powerful wide 1-way directional frontal cleave (NO 360° spin!)
      if (progress < 0.24) return { pose: 'windup_fore', ...lunge(-4, -1), mutatorId, progress };
      if (progress < 0.58) return { pose: 'slash_mid_fore', ...lunge(7), mutatorId, progress };
      return { pose: 'slash_fore', ...lunge(progress < 0.84 ? 8 : 4, 1), mutatorId, progress };
    case 'circle':
      return inWindup
        ? { pose: 'circle_salute', offX: 0, offY: -1, overlay: 'circle_salute', mutatorId, progress }
        : { pose: 'circle_plunge', offX: 0, offY: 2, overlay: 'circle_plunge', mutatorId, progress };
    case 'aegis_strike': {
      // Knight Lv.10 Aegis Strike: 3-beat shield-braced blade draw -> mid-arc snap -> sweeping golden finish!
      if (inWindup) {
        return { pose: 'aegis_draw', ...lunge(-3), overlay: 'aegis_glint', mutatorId, progress };
      }
      const postT = (elapsed - action.windupMs) / Math.max(1, totalDur - action.windupMs);
      if (postT < 0.42) {
        return { pose: 'slash_mid_fore', ...lunge(6), overlay: 'aegis_glint', mutatorId, progress };
      }
      return { pose: 'aegis_release', ...lunge(postT < 0.76 ? 6 : 3), overlay: 'aegis_glint', mutatorId, progress };
    }
    case 'mend_kneel':
      // Knight Lv.10 Sanctuary Mend: reverent one-knee prayer with rising emerald-gold light!
      return { pose: 'mend_kneel', offX: 0, offY: 2, overlay: 'mend_halo', mutatorId, progress };
    case 'taunt_bash': {
      // Knight Lv.14 Mystic Taunt: rhythmic DOUBLE shield-bang recoil!
      const beat = progress < 0.45 ? Math.sin((progress / 0.45) * Math.PI) : Math.sin(((progress - 0.45) / 0.55) * Math.PI);
      return {
        pose: 'taunt_bang',
        offX: Math.round(dirX * (2 + beat * 2)),
        offY: Math.round(-beat * 2),
        overlay: 'taunt_sparks',
        mutatorId,
        progress
      };
    }
    case 'war_cry':
      // Knight Lv.20 War Cry: proud wide-stance skyward blade hoist + rallying banner aura!
      return inWindup
        ? { pose: 'windup_back', offX: 0, offY: 1, mutatorId, progress }
        : {
            pose: 'war_cry_roar',
            offX: 0,
            offY: Math.round(-Math.sin(Math.min(1, (progress - 0.25) / 0.75) * Math.PI) * 3),
            overlay: 'war_cry_banner',
            mutatorId,
            progress
          };
    case 'holy_smite': {
      // Paladin Lv.30 Holy Smite: levitating sky-call leap -> blazing mid-arc -> cathedral judgment slam!
      if (inWindup) {
        const leapT = Math.min(1, elapsed / Math.max(1, action.windupMs));
        const lift = Math.round(Math.sin(leapT * Math.PI) * 11 + 4);
        return { pose: 'smite_call', ...lunge(1, -lift), overlay: 'smite_halo', mutatorId, progress };
      }
      const postT = (elapsed - action.windupMs) / Math.max(1, totalDur - action.windupMs);
      if (postT < 0.26) {
        return { pose: 'slash_mid_fore', ...lunge(7), overlay: 'smite_halo', mutatorId, progress };
      }
      return {
        pose: 'smite_strike',
        ...lunge(6, progress < 0.74 ? 2 : 0),
        overlay: 'smite_halo',
        mutatorId,
        progress
      };
    }
    case 'divine_sanctuary':
      // Paladin Lv.30 Divine Sanctuary: solemn cross-guard over chest -> grand levitation with unfurled Golden Seraph Wings!
      return inWindup
        ? { pose: 'sanctuary_cross', offX: 0, offY: 1, mutatorId, progress }
        : {
            pose: 'sanctuary_wings',
            offX: 0,
            offY: Math.round(-4 - Math.sin(progress * Math.PI) * 5),
            overlay: 'sanctuary_wings',
            mutatorId,
            progress
          };
    case 'paladin_purify':
      // Paladin Lv.34 Purify: shield hoisted flat overhead like a blazing prism sun-mirror!
      return {
        pose: 'purify_lift',
        offX: 0,
        offY: Math.round(-Math.sin(progress * Math.PI) * 3),
        overlay: 'purify_sun',
        mutatorId,
        progress
      };
    case 'berserker_frenzy':
      // Berserker Lv.30 Frenzy: primal crouched coil -> savage crimson rage roar eruption!
      return inWindup
        ? { pose: 'frenzy_crouch', offX: 0, offY: 3, mutatorId, progress }
        : {
            pose: 'frenzy_roar',
            offX: Math.round(Math.sin(progress * Math.PI * 10) * 1.5),
            offY: Math.round(-Math.sin(progress * Math.PI) * 3),
            overlay: 'frenzy_rage',
            mutatorId,
            progress
          };
    case 'berserker_whirl': {
      // Berserker Lv.30 Whirlwind: savage rapid 4-beat crouched horizontal blender spin!
      const phase = Math.floor(progress * 4) % 2;
      return {
        pose: phase === 0 ? 'whirl_spin_a' : 'whirl_spin_b',
        offX: Math.round((phase === 0 ? 1 : -1) * 2),
        offY: 1,
        overlay: 'whirl_cyclone',
        mutatorId,
        progress
      };
    }
    case 'crimson_rend': {
      // Berserker Lv.34 Crimson Rend: 3-beat feral rear-shoulder heave -> mid-cleave -> ground-tearing slam!
      if (inWindup) {
        return { pose: 'rend_heave', ...lunge(-4, 1), overlay: 'rend_slag', mutatorId, progress };
      }
      const postT = (elapsed - action.windupMs) / Math.max(1, totalDur - action.windupMs);
      if (postT < 0.28) {
        return { pose: 'slash_mid_fore', ...lunge(8), overlay: 'rend_slag', mutatorId, progress };
      }
      return { pose: 'rend_rip', ...lunge(8, 2), overlay: 'rend_slag', mutatorId, progress };
    }
    case 'focus':
      return { pose: 'focus_stance', offX: 0, offY: 1, overlay: 'focus', mutatorId, progress };
    case 'bow_draw':
    case 'bow_pierce':
    case 'bow_volley': {
      const windup = Math.max(1, action.windupMs);
      const drawFill = Math.min(1, elapsed / windup);
      const releaseAge = elapsed - windup;
      const releaseFlash = !inWindup && releaseAge < 110 ? Math.max(0, 1 - releaseAge / 110) : 0;
      return inWindup
        ? { pose: 'bow_draw', ...lunge(-1.5), progress, bowDrawFill: drawFill, bowReleaseFlash: 0 }
        : {
            pose: 'bow_release',
            ...lunge(-2.5),
            progress,
            bowDrawFill: releaseFlash > 0 ? 1 : undefined,
            bowReleaseFlash: releaseFlash
          };
    }
    case 'mage_cast_l':
      return inWindup
        ? { pose: 'mage_gather', ...lunge(-1, -1), overlay: 'mage_gather', progress }
        : { pose: 'mage_cast_l', ...lunge(3, -1), overlay: 'mage_release', progress };
    case 'mage_cast_r':
      return inWindup
        ? { pose: 'mage_gather', ...lunge(-1, -1), overlay: 'mage_gather', progress }
        : { pose: 'mage_cast_r', ...lunge(4, -2), overlay: 'mage_release', progress };
    case 'mage_burst':
      return inWindup
        ? { pose: 'mage_gather', ...lunge(-2, -2), overlay: 'mage_gather', progress }
        : { pose: 'mage_burst_cast', ...lunge(5, -3), overlay: 'mage_release', progress };
    case 'mage_channel':
      return inWindup
        ? { pose: 'mage_gather', offX: 0, offY: -3, overlay: 'mage_gather', progress }
        : {
            pose: 'mage_channel',
            offX: 0,
            offY: Math.round(-4 - Math.sin(progress * Math.PI) * 4),
            overlay: 'mage_channel',
            progress
          };
    case 'taunt':
      return inWindup
        ? { pose: 'taunt_bang', offX: 0, offY: -1, overlay: 'taunt_sparks', mutatorId, progress }
        : { pose: 'war_cry_roar', ...lunge(2), mutatorId, progress };
    case 'block':
      return { pose: 'block', ...lunge(1), mutatorId, progress };
    default:
      return { pose: 'attack', offX: 0, offY: 0, progress };
  }
}

/**
 * Draws a hand-crafted stepped pixel-art crescent blade smear snapped to Lutik's
 * world pixel size (zero smooth vector lines!) with a rich body fill, razor-bright
 * leading edge, and sharp tapered pixel tips.
 */
function drawPixelSlashArc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  maxThickness: number,
  tailAng: number,
  headAng: number,
  bodyColor: string,
  edgeColor: string,
  pxUnit: number,
  rimColor?: string
): void {
  const span = headAng - tailAng;
  if (Math.abs(span) < 0.05) return;
  const p = Math.max(2, Math.round(pxUnit));
  const arcLen = Math.abs(span) * outerR;
  const steps = Math.max(10, Math.min(44, Math.ceil(arcLen / (p * 0.85))));

  const snap = (v: number) => Math.round(v / p) * p;

  // Optional subtle warm dark trailing accent along leading crest so the blade pops on bright stone too
  if (rimColor) {
    ctx.fillStyle = rimColor;
    for (let i = Math.floor(steps * 0.25); i <= steps; i++) {
      const u = i / steps;
      const ang = tailAng + span * u;
      const rx = snap(cx + Math.cos(ang) * (outerR + p * 0.85));
      const ry = snap(cy + Math.sin(ang) * (outerR + p * 0.85));
      ctx.fillRect(rx, ry, p, p);
    }
  }

  // Stepped pixel crescent body (fullest belly near u=0.72, tapering cleanly to 1-pixel points at both ends)
  ctx.fillStyle = bodyColor;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const ang = tailAng + span * u;
    const taper = Math.sin(Math.pow(u, 0.7) * Math.PI);
    const thickPx = Math.max(1, Math.round((maxThickness * taper) / p));
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    for (let d = 0; d < thickPx; d++) {
      const r = Math.max(4, outerR - d * p);
      ctx.fillRect(snap(cx + cos * r), snap(cy + sin * r), p, p);
    }
  }

  // Blazing bright leading cutting edge hugging the outer 68% of the blade sweep
  ctx.fillStyle = edgeColor;
  const hiStart = Math.floor(steps * 0.28);
  for (let i = hiStart; i <= steps; i++) {
    const u = i / steps;
    const localU = (u - 0.28) / 0.72;
    const ang = tailAng + span * u;
    const hiThick = Math.max(1, Math.round((maxThickness * 0.34 * Math.sin(Math.pow(Math.max(0, localU), 0.72) * Math.PI)) / p));
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    for (let d = 0; d < hiThick; d++) {
      const r = Math.max(4, outerR - d * p);
      ctx.fillRect(snap(cx + cos * r), snap(cy + sin * r), p, p);
    }
  }
}

/**
 * Draws a crisp pixel-snapped shockwave / rune ring (optional ellipse squash for grounded 2.5D perspective).
 */
function drawPixelRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  pxUnit: number,
  squashY = 1,
  thicknessLayers = 1
): void {
  const p = Math.max(2, Math.round(pxUnit));
  const snap = (v: number) => Math.round(v / p) * p;
  const steps = Math.max(16, Math.min(64, Math.ceil((Math.PI * 2 * radius) / (p * 1.15))));
  ctx.fillStyle = color;
  for (let layer = 0; layer < thicknessLayers; layer++) {
    const r = Math.max(2, radius - layer * p);
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * Math.PI * 2;
      ctx.fillRect(snap(cx + Math.cos(ang) * r), snap(cy + Math.sin(ang) * r * squashY), p, p);
    }
  }
}

interface VisualPos {
  x: number;
  y: number;
}

interface LocomotionTrack {
  lastX: number;
  lastY: number;
  distAccum: number;
  stepCount: number;
  moving: boolean;
  lastTrailAt: number;
}

interface TrailParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  createdAt: number;
  durationMs: number;
}

interface ActiveVisualEffect extends CombatEffectEvent {
  createdAt: number;
  durationMs: number;
  delayMs?: number;
}

interface ActiveChatBubble {
  text: string;
  channel: 'global' | 'party' | 'guild';
  createdAt: number;
  durationMs: number;
  wrappedLines?: string[];
  wrappedFontSize?: number;
  wrappedTextW?: number;
}

interface ActiveEmoteBubble {
  emoteId: EmoteId;
  createdAt: number;
  durationMs: number;
}

interface AmbientBiomeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  color: string;
}

interface PetReactionState {
  text: string;
  createdAt: number;
  durationMs: number;
  hearts: Array<{ dx: number; dy: number; speed: number; delay: number }>;
}

export type TapPickResult =
  | { kind: 'monster'; monster: MonsterState }
  | { kind: 'npc'; npc: NpcState }
  | { kind: 'pet'; petId: PetId; ownerId: string }
  | { kind: 'player'; player: PublicPlayer }
  | { kind: 'obelisk'; obelisk: ObeliskState }
  | { kind: 'shrine'; shrine: ShrineState }
  | { kind: 'quest_prop'; prop: QuestPropSnapshot }
  | { kind: 'pq_chest'; chest: PqBonusChestState }
  | { kind: 'node'; node: ResourceNodeState }
  | { kind: 'signpost'; portal: PortalState; worldX: number; worldY: number }
  | { kind: 'portal'; portal: PortalState }
  | { kind: 'loot'; loot: GroundLoot }
  | { kind: 'minimap' }
  | { kind: 'tile'; x: number; y: number };

const ZOOM_STEPS = [1.0, 1.25, 0.82];

interface GroundDecal {
  x: number;
  y: number;
  kind: 'boot' | 'grass_step' | 'slime_ooze' | 'track';
  angle: number;
  color: string;
  highlight?: string;
  rx: number;
  ry: number;
  createdAt: number;
  durationMs: number;
}

export class WorldRenderer {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly smoothPos = new Map<string, VisualPos>();
  private readonly monsterMoveSpeed = new Map<string, number>();
  private readonly monsterTrackDist = new Map<string, number>();
  private readonly monsterWalkDist = new Map<string, number>();
  private readonly monsterFacing8 = new Map<string, EntityFacingTracker>();
  private readonly playerFacing8 = new Map<string, EntityFacingTracker>();
  private readonly petTrailPos = new Map<string, PetTrailState>();
  private readonly petReactions = new Map<string, PetReactionState>();
  private readonly playerIdleState = new Map<string, { x: number; y: number; since: number }>();
  private readonly playerCombatStance = new Map<
    string,
    { lastCombatAt: number; lastHp: number; wasDrawn: boolean; sheathAnimUntil: number }
  >();
  private readonly lastCookBeatKey = new Map<string, string>();
  private readonly playerCookWalkPos = new Map<
    string,
    { x: number; y: number; dist: number; stepCount: number; lastMs: number }
  >();
  private readonly lastSmithBeatKey = new Map<string, string>();
  private readonly playerSmithWalkPos = new Map<
    string,
    { x: number; y: number; dist: number; stepCount: number; lastMs: number }
  >();
  private readonly lastHerbBeatKey = new Map<string, string>();
  private readonly playerHerbWalkPos = new Map<
    string,
    { x: number; y: number; dist: number; stepCount: number; lastMs: number }
  >();
  private readonly lastRuneBeatKey = new Map<string, string>();
  private readonly playerRuneWalkPos = new Map<
    string,
    { x: number; y: number; dist: number; stepCount: number; lastMs: number }
  >();
  private readonly locomotion = new Map<string, LocomotionTrack>();
  private readonly groundDecals: GroundDecal[] = [];
  private readonly trails: TrailParticle[] = [];
  private readonly effects: ActiveVisualEffect[] = [];
  private readonly levelUpCelebrations: ActiveLevelUpCelebration[] = [];
  private readonly framePlayerAnchors = new Map<string, { cx: number; footY: number }>();
  private readonly chatBubbles = new Map<string, ActiveChatBubble>();
  private readonly emotes = new Map<string, ActiveEmoteBubble>();
  private readonly seenLootIds = new Set<string>();
  private seenLootZoneId = '';
  private shakeAmp = 0;
  private shakeUntil = 0;
  private shakeDuration = 1;
  private hitstopUntil = 0;
  private hitstopFrozenServerNow = 0;
  private hitstopFrozenLocalNow = 0;
  private readonly moveReconciler = new MovementReconciler();
  private readonly combatPredictor = new CombatActionPredictor();
  private estimatedRttMs = 0;
  private dummyHits: Array<{ amount: number; at: number; isCrit?: boolean }> = [];
  private dummyPeak = 0;
  private dummyLastHitAt = 0;
  private ambientParticles: AmbientBiomeParticle[] = [];
  private ambientZoneId = '';
  private exploredRiftMask: Uint8Array | null = null;
  private exploredRiftCount = 0;
  private exploredRiftLastPx = -999;
  private exploredRiftLastPy = -999;
  private exploredRiftZoneId = '';
  private camX = 0;
  private camY = 0;
  private camInitialized = false;
  private tapMarker: { x: number; y: number; expiresAt: number } | null = null;
  private rafId: number | null = null;
  private renderLoopStarted = false;
  private renderPaused = false;
  private lastFrameTime = 0;
  private snapshotReceivedAt = 0;
  private lastSelfAttackAt = -1;
  private zoomIndex = 0;
  private tileSize = 48;
  private lastDpr = 1;
  private viewW = 0;
  private viewH = 0;
  private orientationTimers: number[] = [];
  private localStickVx = 0;
  private localStickVy = 0;
  private predictedStickVx = 0;
  private predictedStickVy = 0;
  private localAimX = 1;
  private localAimY = 0;
  private attackAimActive = false;
  private attackAimX = 1;
  private attackAimY = 0;
  private spellAimPreview: {
    spellId: string;
    aimX: number;
    aimY: number;
    canceling: boolean;
    distanceRatio: number;
  } | null = null;
  private localFacing: 'left' | 'right' | null = null;
  private facingCandidateId: string | null = null;
  private manualWaypointZoneId: string | null = null;
  private selectedSignpostPortalId: string | null = null;
  private hoveredResourceNodeId: string | null = null;
  private hoveredPortalId: string | null = null;
  private lastCanvasLeft = 0;
  private lastCanvasTop = 0;
  private lastOffsetX = 0;
  private lastOffsetY = 0;
  private hasRenderTransform = false;
  private onFrameRendered: (() => void) | null = null;
  private selfFishingVisual: FishingVisualSnapshot | null = null;
  private selfFishingSessionActive = false;
  private readonly skillingItemPops: Array<{
    templateId: string;
    itemName: string;
    rarity: Rarity;
    quantity: number;
    burntQuantity?: number;
    destTag?: 'pouch' | 'bag';
    worldX: number;
    worldY: number;
    createdAt: number;
    durationMs: number;
  }> = [];
  private activeDialogueSpeaker: { npcId: string; speaker: 'npc' | 'player' } | null = null;
  private compassHudAvoidRects: HudAvoidRect[] = [];
  private compassHudAvoidStamp = -1;
  private compassHudAvoidViewportKey = '';
  private waterFishEco: WaterFishEcosystem | null = null;
  private lastFishEcoStepMs = 0;
  private readonly nodePrevHp = new Map<string, { hp: number; depleted: boolean; speciesKey: string }>();
  private readonly nodeHitShake = new Map<string, { at: number; dir: number; kind: 'tree' | 'ore' | 'herb' | 'essence' }>();
  private readonly fellingTrees = new Map<string, { startedAt: number; speciesKey: string; dir: number }>();
  private readonly treeChopNotchHits = new Map<string, { count: number; dir: number; lastAt: number }>();
  private readonly woodcutSessionStart = new Map<string, { nodeId: string; startedAt: number }>();
  private nodeTrackingZoneId = '';
  private darkMaskCanvas: HTMLCanvasElement | null = null;
  private readonly npcLiveStates = new Map<
    string,
    {
      zoneId: string;
      x: number;
      y: number;
      homeX: number;
      homeY: number;
      targetX: number;
      targetY: number;
      facingLeft: boolean;
      mode: 'idle' | 'stroll' | 'work';
      nextSwitchAt: number;
      seed: number;
    }
  >();

  public pushSkillingItemPop(pop: {
    templateId: string;
    itemName: string;
    rarity: Rarity;
    quantity: number;
    burntQuantity?: number;
    destTag?: 'pouch' | 'bag';
  }): void {
    const selfPos = this.self ? this.smoothPos.get(this.self.id) ?? { x: this.self.x, y: this.self.y } : null;
    if (!selfPos) return;
    const now = performance.now();
    // Stagger slightly if another pop was pushed within 240ms so double/multi-drops don't overlap
    const latest = this.skillingItemPops[this.skillingItemPops.length - 1];
    const startAt = latest && now - latest.createdAt < 240 ? latest.createdAt + 220 : now;
    this.skillingItemPops.push({
      ...pop,
      worldX: selfPos.x,
      worldY: selfPos.y,
      createdAt: startAt,
      durationMs: 1750
    });
    if (this.skillingItemPops.length > 10) {
      this.skillingItemPops.splice(0, this.skillingItemPops.length - 10);
    }
  }

  public setFishingVisualState(
    snapshot: FishingVisualSnapshot | null,
    sessionActive = snapshot !== null
  ): void {
    this.selfFishingVisual = snapshot;
    this.selfFishingSessionActive = sessionActive;
  }

  public setActiveDialogueSpeaker(speaker: { npcId: string; speaker: 'npc' | 'player' } | null): void {
    this.activeDialogueSpeaker = speaker;
  }

  public map: ZoneMapData | null = null;
  public self: PlayerState | null = null;
  public snapshot: ZoneSnapshot | null = null;
  public connected = true;
  public showMinimap = true;
  public showWeather = true;
  public showThirdJobAura = true;
  public showProximitySigns = true;
  public dayNightCycle = false;
  public minimapScale = 1.0;
  public reducedScreenShake = false;
  public damageTextScale: 'compact' | 'normal' | 'large' = 'normal';
  public colorblindMode = false;
  public onFacingCandidateChange?: (monster: MonsterState | null) => void;

  private terrainCacheCanvas: HTMLCanvasElement | null = null;
  private terrainCacheKey = '';
  private terrainCachePadX = 0;
  private terrainCachePadTop = 0;
  private terrainStageCanvas: HTMLCanvasElement | null = null;
  private terrainStageCtx: CanvasRenderingContext2D | null = null;
  private terrainStageKey = '';
  private terrainStageRect: StageCropRect | null = null;
  private sharpSpriteCache = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
  private terrainAnimatedTiles: Array<{ x: number; y: number; tile: TileType }> = [];

  private sharp(src: HTMLCanvasElement): HTMLCanvasElement {
    return getSharp2xSprite(src, this.sharpSpriteCache);
  }
  private terrainWaterUnderlayTiles: Array<{
    x: number;
    y: number;
    hasShore: boolean;
    nLand: boolean;
    sLand: boolean;
    hSeed: number;
  }> = [];
  private terrainWaterfalls: Array<{ tx: number; mapH: number; colH: number; tipH: number }> = [];

  // Per-frame performance caches (eliminates forced layout/style reads & per-frame gradient/tile allocations)
  private canvasRectLeft = 0;
  private canvasRectTop = 0;
  private canvasRectW = 0;
  private canvasRectH = 0;
  private hudSafeRight = 0;
  private hudSafeTop = 0;
  private minimapCacheCanvas: HTMLCanvasElement | null = null;
  private minimapCacheKey = '';
  private lastMinimapBounds: { x: number; y: number; w: number; h: number } | null = null;
  private glowSpriteCache = new Map<string, HTMLCanvasElement>();
  private sunbeamSpriteCache = new Map<string, HTMLCanvasElement>();
  private atmosphereOverlayCanvas: HTMLCanvasElement | null = null;
  private atmosphereOverlayKey = '';
  private deferredAdditiveHalos: Array<{
    sprite: HTMLCanvasElement;
    wx: number;
    wy: number;
    radius: number;
    alpha: number;
  }> = [];
  private labelWidthCache = new Map<string, number>();
  private frameLabelRects: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
  private backdropCacheCanvas: HTMLCanvasElement | null = null;
  private backdropCacheKey = '';

  getMonsterIconUrl(spriteKey: string): string {
    return this.atlas.getMonsterIconDataUrl(spriteKey);
  }

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly atlas: SpriteAtlas
  ) {
    this.ctx = (canvas.getContext('2d', { alpha: false }) ?? canvas.getContext('2d'))!;
    registerSharpCanvasReleaser((src) => {
      const up = this.sharpSpriteCache.get(src);
      if (up) {
        this.sharpSpriteCache.delete(src);
        try {
          up.width = 0;
          up.height = 0;
        } catch {
          // Ignore headless canvas mocks
        }
      }
    });
    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('orientationchange', () => this.scheduleOrientationResize());
    window.screen?.orientation?.addEventListener?.('change', () => this.scheduleOrientationResize());
    window.visualViewport?.addEventListener('resize', () => this.resize());
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => this.resize());
      ro.observe(this.canvas);
    }
    this.canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' || !this.map || !this.snapshot) return;
      const ts = this.tileSize;
      const rect = this.canvas.getBoundingClientRect();
      const worldPxX = e.clientX - rect.left + (this.camX - rect.width / 2);
      const worldPxY = e.clientY - rect.top + (this.camY - rect.height / 2);

      let bestNodeId: string | null = null;
      let bestNodeDist = Infinity;
      for (const node of this.snapshot.resourceNodes ?? []) {
        const cx = (node.x + 0.5) * ts;
        const cy = node.kind === 'tree' ? (node.y + 0.15) * ts : (node.y + 0.45) * ts;
        const hitR = node.kind === 'tree' || node.kind === 'campfire' || node.kind === 'anvil' ? ts * 0.96 : ts * 0.82;
        const d = Math.hypot(worldPxX - cx, worldPxY - cy);
        if (d <= hitR && d < bestNodeDist) {
          bestNodeDist = d;
          bestNodeId = node.id;
        }
      }
      this.hoveredResourceNodeId = bestNodeId;

      let bestPortalId: string | null = null;
      for (const portal of this.map.portals ?? []) {
        if (portal.style !== 'lair') continue;
        const cx = (portal.x + 0.5) * ts;
        const cy = (portal.y + 0.35) * ts;
        if (Math.hypot(worldPxX - cx, worldPxY - cy) <= ts * 0.95) {
          bestPortalId = portal.id;
          break;
        }
      }
      this.hoveredPortalId = bestPortalId;
    });
    this.canvas.addEventListener('pointerleave', () => {
      this.hoveredResourceNodeId = null;
      this.hoveredPortalId = null;
    });
  }

  private getEstimatedServerNow(nowPerf = performance.now()): number {
    return this.snapshot
      ? this.snapshot.serverTime + Math.min(80, Math.max(0, nowPerf - this.snapshotReceivedAt))
      : Date.now();
  }

  setEstimatedRttMs(rttMs: number): void {
    this.estimatedRttMs = Number.isFinite(rttMs) && rttMs > 0 ? rttMs : 0;
  }

  setServerAckMoveSeq(ackMoveSeq: number | undefined, ackMoveElapsedMs?: number): void {
    this.moveReconciler.onServerAck(ackMoveSeq, ackMoveElapsedMs);
  }

  getSelfRenderPos(): { x: number; y: number } | null {
    if (!this.self) return null;
    const smooth = this.smoothPos.get(this.self.id);
    return smooth ? { x: smooth.x, y: smooth.y } : { x: this.self.x, y: this.self.y };
  }

  shouldSuppressServerMobilitySfx(kind: 'blink' | 'dodge'): boolean {
    return this.combatPredictor.shouldSuppressServerMobilitySfx(kind, performance.now(), this.estimatedRttMs);
  }

  shouldSuppressServerMainSpellSfx(spellId: string): boolean {
    return this.combatPredictor.shouldSuppressServerMainSpellSfx(spellId, performance.now(), this.estimatedRttMs);
  }

  setSnapshot(self: PlayerState, snapshot: ZoneSnapshot): void {
    const snapNowPerf = performance.now();
    this.combatPredictor.onServerState(self, snapNowPerf, this.estimatedRttMs);

    // Trigger synced auto-attack SFX whenever our character fires a new auto-attack
    if (this.lastSelfAttackAt >= 0 && self.lastAttackAt > this.lastSelfAttackAt) {
      const firedSpellId = self.combatAction?.spellId;
      const alreadyPlayedLocally = this.combatPredictor.shouldSuppressServerAttackSfx(
        snapNowPerf,
        this.estimatedRttMs
      );
      if (alreadyPlayedLocally) {
        // Basic-attack SFX already played immediately on client prediction!
      } else if (firedSpellId && SPELLS[firedSpellId]) {
        // Slotted Main Button spell plays its own full playSpellCast SFX via the effect event!
      } else if (self.classId === 'knight' || getEquippedSkillingTool(self)) {
        const ak = self.combatAction?.kind;
        const swingVariant =
          ak === 'paladin_cut' ||
          ak === 'paladin_shield_bash' ||
          ak === 'paladin_sun_chop' ||
          ak === 'zerk_wide_rip' ||
          ak === 'zerk_heavy_chop' ||
          ak === 'swipe_r' ||
          ak === 'poke'
            ? ak
            : 'swipe_l';
        audio.playSwordSwing(undefined, swingVariant);
      } else if (self.classId === 'wizard') {
        audio.playFireballShot();
      } else {
        audio.playBowShot();
      }
    }
    this.lastSelfAttackAt = self.lastAttackAt;

    // Detect newly spawned Rare/Epic/Mythic ground loot and trigger Diablo-style drop chimes!
    if (snapshot.zoneId !== this.seenLootZoneId) {
      this.seenLootZoneId = snapshot.zoneId;
      this.seenLootIds.clear();
      for (const l of snapshot.loot) this.seenLootIds.add(l.id);
    } else {
      let bestNewRarity: 'rare' | 'epic' | 'mythic' | null = null;
      const rank = { rare: 1, epic: 2, mythic: 3 } as const;
      const currentIds = new Set<string>();
      for (const l of snapshot.loot) {
        currentIds.add(l.id);
        if (!this.seenLootIds.has(l.id) && l.item && !l.droppedById && (l.rarity === 'rare' || l.rarity === 'epic' || l.rarity === 'mythic')) {
          if (!bestNewRarity || rank[l.rarity] > rank[bestNewRarity]) {
            bestNewRarity = l.rarity;
          }
        }
      }
      this.seenLootIds.clear();
      for (const id of currentIds) this.seenLootIds.add(id);
      if (bestNewRarity) {
        audio.playLootBeamChime(bestNewRarity);
      }
    }

    // Keep local aim in sync when not actively holding movement or attack aim stick
    if (
      !this.attackAimActive &&
      Math.hypot(this.localStickVx, this.localStickVy) < 0.05 &&
      Math.hypot(self.aimX, self.aimY) >= 0.05
    ) {
      this.localAimX = self.aimX;
      this.localAimY = self.aimY;
      if (Math.abs(self.aimX) >= 0.15) {
        this.localFacing = self.aimX < 0 ? 'left' : 'right';
      }
    }

    // Track tree/ore hits and timber felling transitions for tactile multi-chop visual feedback
    if (snapshot.zoneId !== this.nodeTrackingZoneId) {
      this.nodeTrackingZoneId = snapshot.zoneId;
      this.nodePrevHp.clear();
      this.nodeHitShake.clear();
      this.fellingTrees.clear();
      this.treeChopNotchHits.clear();
      this.woodcutSessionStart.clear();
    }
    for (const node of snapshot.resourceNodes) {
      if (
        node.kind !== 'tree' &&
        node.kind !== 'ore_vein' &&
        node.kind !== 'herb_patch' &&
        node.kind !== 'rune_essence_rock'
      ) {
        continue;
      }
      const depleted = node.depletedUntil > snapshot.serverTime || node.hp <= 0;
      const speciesKey =
        node.tierId === 'birch_tree'
          ? 'tree_birch'
          : node.tierId === 'willow_tree'
            ? 'tree_willow'
            : node.tierId === 'ashen_tree'
              ? 'tree_ashen'
              : node.tierId === 'elderwood_tree'
                ? 'tree_elderwood'
                : 'tree_oak';
      const prev = this.nodePrevHp.get(node.id);
      if (prev && !prev.depleted) {
        const hitter =
          snapshot.players.find(
            (pl) =>
              (pl.activeSkill === 'woodcutting' ||
                pl.activeSkill === 'mining' ||
                pl.activeSkill === 'herblore' ||
                pl.activeSkill === 'runecrafting') &&
              pl.skillTargetX === node.x &&
              pl.skillTargetY === node.y
          ) ?? self;
        const dir = hitter.x <= node.x ? 1 : -1;
        if (node.hp < prev.hp) {
          this.nodeHitShake.set(node.id, {
            at: snapNowPerf,
            dir,
            kind:
              node.kind === 'tree'
                ? 'tree'
                : node.kind === 'ore_vein'
                  ? 'ore'
                  : node.kind === 'herb_patch'
                    ? 'herb'
                    : 'essence'
          });
        }
        if (depleted && node.kind === 'tree') {
          this.fellingTrees.set(node.id, { startedAt: snapNowPerf, speciesKey, dir });
          if (Math.hypot(self.x - node.x, self.y - node.y) <= 3.2) {
            this.triggerCameraShake(2.2, 160);
          }
        }
      }
      this.nodePrevHp.set(node.id, { hp: node.hp, depleted, speciesKey });
    }

    this.self = self;
    this.snapshot = snapshot;
    this.snapshotReceivedAt = snapNowPerf;
  }

  setLocalStick(vx: number, vy: number): void {
    this.localStickVx = vx;
    this.localStickVy = vy;
    const mag = Math.hypot(vx, vy);
    if (mag < 0.05) {
      this.predictedStickVx = 0;
      this.predictedStickVy = 0;
    }
    if (mag >= 0.08 && !this.attackAimActive) {
      this.localAimX = vx / mag;
      this.localAimY = vy / mag;
      if (Math.abs(vx) >= 0.08) {
        this.localFacing = vx < 0 ? 'left' : 'right';
      }
    }
  }

  recordNetworkMoveStick(vx: number, vy: number): number {
    this.setLocalStick(vx, vy);
    this.predictedStickVx = vx;
    this.predictedStickVy = vy;
    const now = performance.now();
    const serverNow = this.getEstimatedServerNow(now);
    const baseSpeedMult = this.self
      ? this.combatPredictor.getBaseMoveSpeedMultiplier(this.self, serverNow)
      : 1;
    return this.moveReconciler.recordStickInput(vx, vy, now, baseSpeedMult);
  }

  predictBasicAttack(aimX: number, aimY: number): boolean {
    if (!this.self || !this.map) return false;
    const now = performance.now();
    const serverNow = this.getEstimatedServerNow(now);
    let curPos = this.smoothPos.get(this.self.id);
    if (!curPos) {
      curPos = { x: this.self.x, y: this.self.y };
      this.smoothPos.set(this.self.id, curPos);
    }

    const pred = this.combatPredictor.predictBasicAttack(
      this.self,
      this.map,
      curPos.x,
      curPos.y,
      aimX,
      aimY,
      now,
      this.estimatedRttMs,
      serverNow
    );
    if (!pred) return false;

    if (!this.attackAimActive && Math.hypot(this.localStickVx, this.localStickVy) < 0.05) {
      this.localAimX = pred.dirX;
      this.localAimY = pred.dirY;
      if (Math.abs(pred.dirX) >= 0.12) {
        this.localFacing = pred.dirX < 0 ? 'left' : 'right';
      }
    }

    if (pred.action && pred.moveSpeedMult < 0.999) {
      this.moveReconciler.recordActionSpeedWindow(now, pred.action.endsAt, pred.moveSpeedMult);
    }
    if (pred.stepImpulse > 0) {
      const stepped = moveContinuous(this.map, curPos.x, curPos.y, pred.dirX, pred.dirY, 1, pred.stepImpulse);
      curPos.x = stepped.x;
      curPos.y = stepped.y;
      this.moveReconciler.recordStepImpulse(pred.dirX, pred.dirY, pred.stepImpulse, now);
    }

    if (pred.kind === 'main_spell' && pred.spellId) {
      audio.playSpellCast(pred.spellId, getActiveSpellMutatorId(this.self, pred.spellId));
    } else if (pred.basicAttackId === 'basic_unarmed_punch') {
      audio.playPunch(pred.action?.comboStep ?? 1);
    } else if (this.self.classId === 'knight' || pred.isHoldingSkillingTool) {
      const ak = pred.action?.kind;
      const swingVariant =
        ak === 'paladin_cut' ||
        ak === 'paladin_shield_bash' ||
        ak === 'paladin_sun_chop' ||
        ak === 'zerk_wide_rip' ||
        ak === 'zerk_heavy_chop' ||
        ak === 'swipe_r' ||
        ak === 'poke'
          ? ak
          : 'swipe_l';
      audio.playSwordSwing(undefined, swingVariant);
    } else if (this.self.classId === 'wizard') {
      audio.playFireballShot();
    } else {
      audio.playBowShot();
    }

    return true;
  }

  predictSpellCast(spellId: string, aimX?: number, aimY?: number, distanceRatio?: number): boolean {
    if (!this.self || !this.map) return false;
    const now = performance.now();
    const serverNow = this.getEstimatedServerNow(now);
    let curPos = this.smoothPos.get(this.self.id);
    if (!curPos) {
      curPos = { x: this.self.x, y: this.self.y };
      this.smoothPos.set(this.self.id, curPos);
    }

    const pred = this.combatPredictor.predictSpellCast(
      this.self,
      this.map,
      curPos.x,
      curPos.y,
      spellId,
      aimX,
      aimY,
      distanceRatio,
      now,
      this.estimatedRttMs,
      serverNow
    );
    if (!pred) return false;

    if (!this.attackAimActive) {
      this.localAimX = pred.dirX;
      this.localAimY = pred.dirY;
      if (Math.abs(pred.dirX) >= 0.12) {
        this.localFacing = pred.dirX < 0 ? 'left' : 'right';
      }
    }

    if (pred.kind === 'dodge_roll') {
      if (pred.canceledAction) {
        this.moveReconciler.cancelActiveSpeedWindowsAt(now);
      }
      this.effects.push({
        id: `pred_dodge_${Math.round(now)}`,
        kind: 'dodge',
        fromX: curPos.x,
        fromY: curPos.y,
        toX: curPos.x + pred.dirX * (pred.dashSpeed * (pred.dashDurationMs / 1000)),
        toY: curPos.y + pred.dirY * (pred.dashSpeed * (pred.dashDurationMs / 1000)),
        text: 'DODGE!',
        color: pred.color,
        sourcePlayerId: this.self.id,
        spellId: pred.spellId,
        timestamp: Date.now(),
        createdAt: now,
        durationMs: 720
      });
      return true;
    }

    if (pred.kind === 'blink') {
      if (pred.canceledAction) {
        this.moveReconciler.cancelActiveSpeedWindowsAt(now);
      }
      curPos.x = pred.toX;
      curPos.y = pred.toY;
      this.effects.push({
        id: `pred_blink_${Math.round(now)}`,
        kind: 'blink',
        fromX: pred.fromX,
        fromY: pred.fromY,
        toX: pred.toX,
        toY: pred.toY,
        text: 'BLINK!',
        color: pred.color,
        sourcePlayerId: this.self.id,
        spellId: pred.spellId,
        timestamp: Date.now(),
        createdAt: now,
        durationMs: 380
      });
      return true;
    }

    if (pred.action && pred.moveSpeedMult < 0.999) {
      this.moveReconciler.recordActionSpeedWindow(now, pred.action.endsAt, pred.moveSpeedMult);
    }
    if (pred.stepImpulse > 0) {
      const stepped = moveContinuous(this.map, curPos.x, curPos.y, pred.dirX, pred.dirY, 1, pred.stepImpulse);
      curPos.x = stepped.x;
      curPos.y = stepped.y;
      this.moveReconciler.recordStepImpulse(pred.dirX, pred.dirY, pred.stepImpulse, now);
    }
    return true;
  }

  setAttackAim(aimX: number, aimY: number): void {
    const mag = Math.hypot(aimX, aimY);
    if (mag < 0.05) return;
    this.attackAimActive = true;
    this.attackAimX = aimX / mag;
    this.attackAimY = aimY / mag;
    this.localAimX = this.attackAimX;
    this.localAimY = this.attackAimY;
    if (Math.abs(this.attackAimX) >= 0.12) {
      this.localFacing = this.attackAimX < 0 ? 'left' : 'right';
    }
  }

  clearAttackAim(): void {
    if (!this.attackAimActive) return;
    this.attackAimActive = false;
    const mag = Math.hypot(this.localStickVx, this.localStickVy);
    if (mag >= 0.08) {
      this.localAimX = this.localStickVx / mag;
      this.localAimY = this.localStickVy / mag;
      if (Math.abs(this.localStickVx) >= 0.08) {
        this.localFacing = this.localStickVx < 0 ? 'left' : 'right';
      }
    }
  }

  isAttackAimActive(): boolean {
    return this.attackAimActive;
  }

  setSpellAimPreview(spellId: string, aimX: number, aimY: number, canceling = false, distanceRatio = 1): void {
    const mag = Math.hypot(aimX, aimY);
    if (mag < 0.05) return;
    const sp = SPELLS[spellId];
    this.spellAimPreview = {
      spellId,
      aimX: aimX / mag,
      aimY: aimY / mag,
      canceling,
      distanceRatio: isAimableMovementSpell(sp) ? clampMovementDistanceRatio(distanceRatio) : 1
    };
  }

  clearSpellAimPreview(): void {
    this.spellAimPreview = null;
  }

  isSpellAimActive(): boolean {
    return this.spellAimPreview !== null;
  }

  facePoint(worldX: number, worldY: number): void {
    if (!this.self || this.attackAimActive) return;
    const pos = this.smoothPos.get(this.self.id) ?? { x: this.self.x, y: this.self.y };
    const dx = worldX - pos.x;
    const dy = worldY - pos.y;
    const mag = Math.hypot(dx, dy);
    if (mag < 0.05) return;
    this.localAimX = dx / mag;
    this.localAimY = dy / mag;
    if (Math.abs(this.localAimX) >= 0.12) {
      this.localFacing = this.localAimX < 0 ? 'left' : 'right';
    }
  }

  getAimVector(): { aimX: number; aimY: number } {
    if (this.attackAimActive) {
      return { aimX: this.attackAimX, aimY: this.attackAimY };
    }
    const mag = Math.hypot(this.localAimX, this.localAimY);
    if (mag >= 0.05) {
      return { aimX: this.localAimX / mag, aimY: this.localAimY / mag };
    }
    return { aimX: 1, aimY: 0 };
  }

  getMoveVector(): { aimX: number; aimY: number } {
    const stickMag = Math.hypot(this.localStickVx, this.localStickVy);
    if (stickMag >= 0.08) {
      return { aimX: this.localStickVx / stickMag, aimY: this.localStickVy / stickMag };
    }
    return this.getAimVector();
  }

  getFacingCandidate(): MonsterState | null {
    if (!this.self || !this.snapshot) return null;
    const pos = this.smoothPos.get(this.self.id) ?? { x: this.self.x, y: this.self.y };
    const { aimX, aimY } = this.getAimVector();
    const range = computePlayerStats(this.self, this.snapshot?.serverTime).attackRange;
    return findFacingTargetMonster(pos.x, pos.y, aimX, aimY, this.snapshot.monsters, range);
  }

  private computeTileSize(viewW: number, viewH: number): number {
    const minDim = Math.min(viewW, viewH);
    // Crisp, balanced proportions for both iPhone portrait (390px) and iPad landscape/portrait (768–1366px)
    let base = 44;
    if (minDim >= 900) base = 60;
    else if (minDim >= 700) base = 54;
    else if (minDim >= 520) base = 48;
    const raw = Math.round(base * ZOOM_STEPS[this.zoomIndex]);
    return Math.max(32, Math.min(80, raw));
  }

  cycleZoom(): string {
    this.zoomIndex = (this.zoomIndex + 1) % ZOOM_STEPS.length;
    this.resize(true);
    return `${Math.round(ZOOM_STEPS[this.zoomIndex] * 100)}%`;
  }

  private scheduleOrientationResize(): void {
    for (const id of this.orientationTimers) {
      window.clearTimeout(id);
    }
    this.orientationTimers.length = 0;
    const settle = () => {
      window.scrollTo(0, 0);
      this.resize(true);
    };
    settle();
    requestAnimationFrame(settle);
    this.orientationTimers.push(window.setTimeout(settle, 180));
    this.orientationTimers.push(window.setTimeout(settle, 420));
  }

  private syncCanvasSize(viewW: number, viewH: number, dpr: number, force = false): void {
    const targetW = Math.max(1, Math.round(viewW * dpr));
    const targetH = Math.max(1, Math.round(viewH * dpr));
    const nextTileSize = this.computeTileSize(viewW, viewH);

    if (
      !force &&
      this.canvas.width === targetW &&
      this.canvas.height === targetH &&
      this.lastDpr === dpr &&
      this.tileSize === nextTileSize &&
      Math.abs(this.viewW - viewW) < 0.5 &&
      Math.abs(this.viewH - viewH) < 0.5
    ) {
      return;
    }

    const prevTileSize = this.tileSize;
    this.tileSize = nextTileSize;
    if (this.camInitialized && prevTileSize > 0 && nextTileSize !== prevTileSize) {
      const ratio = nextTileSize / prevTileSize;
      this.camX *= ratio;
      this.camY *= ratio;
    }
    if (this.camInitialized && this.map) {
      const clamped = clampCameraPosition({
        rawX: this.camX,
        rawY: this.camY,
        mapPxW: this.map.width * this.tileSize,
        mapPxH: this.map.height * this.tileSize,
        viewW,
        viewH
      });
      this.camX = clamped.x;
      this.camY = clamped.y;
    }

    this.lastDpr = dpr;
    this.viewW = viewW;
    this.viewH = viewH;
    if (force || this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
    this.ctx.setTransform(this.canvas.width / viewW, 0, 0, this.canvas.height / viewH, 0, 0);
  }

  resize(force = false): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    const w = rect.width >= 1 ? rect.width : window.visualViewport?.width || window.innerWidth || 320;
    const h = rect.height >= 1 ? rect.height : window.visualViewport?.height || window.innerHeight || 320;
    this.canvasRectLeft = rect.left;
    this.canvasRectTop = rect.top;
    this.canvasRectW = w;
    this.canvasRectH = h;
    const hudBottomEl = document.getElementById('hud-bottom');
    const hudTopEl = document.getElementById('hud-top');
    this.hudSafeRight = hudBottomEl ? Math.max(0, Math.round(w - hudBottomEl.getBoundingClientRect().right)) : 0;
    const topPad = hudTopEl ? Math.max(0, parseFloat(getComputedStyle(hudTopEl).paddingTop) || 0) : 0;
    this.hudSafeTop = Math.max(0, Math.round(topPad - 4));
    this.syncCanvasSize(w, h, dpr, force);
  }

  private getGlowSprite(key: string, stops: Array<[number, string]>): HTMLCanvasElement {
    const existing = this.glowSpriteCache.get(key);
    if (existing) {
      this.glowSpriteCache.delete(key);
      this.glowSpriteCache.set(key, existing);
      return existing;
    }
    const size = 96;
    const half = size / 2;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const gctx = c.getContext('2d');
    if (gctx) {
      const grad = gctx.createRadialGradient(half, half, 2, half, half, half);
      for (const [stop, color] of stops) {
        grad.addColorStop(stop, color);
      }
      gctx.fillStyle = grad;
      gctx.fillRect(0, 0, size, size);
    }
    lruSetCanvas(this.glowSpriteCache, key, c, isConstrainedMobileDevice() ? 96 : 256);
    return c;
  }

  private getSunbeamSprite(isForest: boolean): HTMLCanvasElement {
    const key = isForest ? 'forest' : 'heartland';
    const existing = this.sunbeamSpriteCache.get(key);
    if (existing) {
      this.sunbeamSpriteCache.delete(key);
      this.sunbeamSpriteCache.set(key, existing);
      return existing;
    }
    const w = 64;
    const h = 128;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const bctx = c.getContext('2d');
    if (bctx) {
      // Soft vertical fade from top sunlight to transparent floor
      const vGrad = bctx.createLinearGradient(0, 0, 0, h);
      vGrad.addColorStop(0, 'rgba(255, 248, 200, 1)');
      vGrad.addColorStop(0.62, isForest ? 'rgba(217, 249, 157, 0.44)' : 'rgba(255, 236, 178, 0.38)');
      vGrad.addColorStop(1, 'rgba(255, 236, 178, 0)');
      bctx.fillStyle = vGrad;
      bctx.fillRect(0, 0, w, h);
      // Soft horizontal feather so beam edges dissolve naturally without hard polygon borders
      bctx.globalCompositeOperation = 'destination-in';
      const hGrad = bctx.createLinearGradient(0, 0, w, 0);
      hGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      hGrad.addColorStop(0.24, 'rgba(255, 255, 255, 1)');
      hGrad.addColorStop(0.76, 'rgba(255, 255, 255, 1)');
      hGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      bctx.fillStyle = hGrad;
      bctx.fillRect(0, 0, w, h);
    }
    lruSetCanvas(this.sunbeamSpriteCache, key, c, isConstrainedMobileDevice() ? 32 : 96);
    return c;
  }

  /**
   * Releases cold offscreen sprite/effect canvases when the app backgrounds on iOS/mobile
   * so WKWebView stays well below iOS Jetsam memory pressure limits.
   */
  public trimMemoryCaches(): number {
    const constrained = isConstrainedMobileDevice();
    let evicted = 0;
    evicted += trimCharacterSpriteCaches(constrained ? 96 : 256, constrained ? 32 : 96);
    evicted += trimMonsterDirectionalCaches(constrained ? 64 : 160, constrained ? 32 : 80);
    evicted += trimPetSpriteCache(constrained ? 48 : 120);
    evicted += trimMountSpriteCaches(constrained ? 32 : 80, constrained ? 24 : 48);
    evicted += trimCanvasMap(this.glowSpriteCache, constrained ? 24 : 64);
    evicted += trimCanvasMap(this.sunbeamSpriteCache, 8);
    if (this.labelWidthCache.size > 400) {
      this.labelWidthCache.clear();
    }
    return evicted;
  }

  resetCamera(x: number, y: number): void {
    const now = performance.now();
    const rawX = x * this.tileSize + this.tileSize / 2;
    const rawY = y * this.tileSize + this.tileSize / 2;
    if (this.map && this.viewW > 0 && this.viewH > 0) {
      const clamped = clampCameraPosition({
        rawX,
        rawY,
        mapPxW: this.map.width * this.tileSize,
        mapPxH: this.map.height * this.tileSize,
        viewW: this.viewW,
        viewH: this.viewH
      });
      this.camX = clamped.x;
      this.camY = clamped.y;
    } else {
      this.camX = rawX;
      this.camY = rawY;
    }
    this.hoveredResourceNodeId = null;
    this.hoveredPortalId = null;
    this.camInitialized = true;
    this.smoothPos.clear();
    if (this.self) {
      this.smoothPos.set(this.self.id, { x, y });
    }
    this.snapshotReceivedAt = now;
    this.lastFrameTime = now;
    this.monsterMoveSpeed.clear();
    this.monsterTrackDist.clear();
    this.monsterWalkDist.clear();
    this.monsterFacing8.clear();
    this.playerFacing8.clear();
    this.petTrailPos.clear();
    this.petReactions.clear();
    this.playerIdleState.clear();
    this.playerCombatStance.clear();
    this.lastCookBeatKey.clear();
    this.playerCookWalkPos.clear();
    this.lastSmithBeatKey.clear();
    this.playerSmithWalkPos.clear();
    this.lastHerbBeatKey.clear();
    this.playerHerbWalkPos.clear();
    this.lastRuneBeatKey.clear();
    this.playerRuneWalkPos.clear();
    this.locomotion.clear();
    this.exploredRiftLastPx = -999;
    this.exploredRiftLastPy = -999;
    this.groundDecals.length = 0;
    this.trails.length = 0;
    for (let i = this.levelUpCelebrations.length - 1; i >= 0; i--) {
      const cel = this.levelUpCelebrations[i];
      if (this.self && cel.trackedPlayerId === this.self.id) {
        cel.worldX = x;
        cel.worldY = y;
      } else {
        this.levelUpCelebrations.splice(i, 1);
      }
    }
    this.localStickVx = 0;
    this.localStickVy = 0;
    this.predictedStickVx = 0;
    this.predictedStickVy = 0;
    this.attackAimActive = false;
    this.spellAimPreview = null;
    this.moveReconciler.reset(now);
    this.combatPredictor.reset();
    audio.setFloatingActive(false);
  }

  setTapMarker(x: number, y: number): void {
    this.tapMarker = { x, y, expiresAt: performance.now() + 550 };
  }

  triggerCameraShake(amplitude: number, durationMs: number): void {
    if (this.reducedScreenShake) return;
    const now = performance.now();
    if (amplitude >= this.shakeAmp || now >= this.shakeUntil) {
      this.shakeAmp = Math.min(6, amplitude);
      this.shakeDuration = Math.max(60, durationMs);
      this.shakeUntil = now + this.shakeDuration;
    }
  }

  pushEffects(events: CombatEffectEvent[]): void {
    const now = performance.now();
    const dummy = this.snapshot?.monsters.find((m) => m.isTrainingDummy);
    const weightySelf = this.self?.combatFeel?.mode === 'weighty';
    for (const ev of events) {
      if (
        (ev.kind === 'blink' || ev.kind === 'dodge') &&
        this.self &&
        Math.hypot(ev.fromX - this.self.x, ev.fromY - this.self.y) <= 5.5 &&
        this.combatPredictor.shouldSuppressServerMobilityEffect(ev.kind, now, this.estimatedRttMs)
      ) {
        continue;
      }
      const durationMs =
        ev.kind === 'slash'
          ? ev.actionKind === 'berserker_whirl'
            ? 560
            : ev.actionKind === 'cleave' || ev.actionKind === 'bash_spin'
              ? 420
              : ev.actionKind === 'holy_smite'
                ? 440
                : ev.actionKind === 'crimson_rend' || ev.actionKind === 'zerk_heavy_chop' || ev.actionKind === 'crushing_breaker'
                  ? 380
                  : ev.actionKind === 'bonk' || ev.actionKind === 'paladin_sun_chop' || ev.actionKind === 'zerk_wide_rip'
                    ? 360
                    : ev.actionKind === 'aegis_strike' || ev.actionKind === 'paladin_shield_bash'
                      ? 300
                      : ev.actionKind === 'poke' || ev.actionKind === 'paladin_cut'
                        ? 275
                        : ev.actionKind === 'lance_flurry'
                          ? 230
                          : 255
          : ev.kind === 'projectile'
            ? 280
            : ev.kind === 'blink'
              ? 380
              : ev.kind === 'aoe'
                ? ev.actionKind === 'holy_smite' || ev.spellId === 'paladin_holy_smite'
                  ? 840
                  : ev.actionKind === 'divine_sanctuary' || ev.spellId === 'paladin_divine_aegis'
                    ? 880
                    : ev.actionKind === 'paladin_purify' || ev.spellId === 'paladin_aegis_consecration'
                      ? 720
                      : ev.actionKind === 'berserker_frenzy' || ev.spellId === 'berserker_bloodlust'
                        ? 740
                        : ev.actionKind === 'berserker_whirl' || ev.spellId === 'berserker_whirlwind'
                          ? 680
                          : ev.actionKind === 'crimson_rend' || ev.spellId === 'berserker_crimson_rend'
                            ? 680
                            : ev.actionKind === 'aegis_strike' || ev.spellId === 'knight_aegis_strike'
                              ? 560
                              : ev.actionKind === 'crushing_breaker' || ev.spellId === 'knight_crushing_breaker'
                                ? 520
                                : ev.actionKind === 'lance_flurry' || ev.spellId === 'knight_lance_flurry'
                                  ? 300
                                  : ev.actionKind === 'circle'
                                    ? 740
                                    : ev.actionKind === 'war_cry' || ev.actionKind === 'taunt_bash'
                                      ? 680
                                      : ev.actionKind === 'focus' || ev.actionKind === 'mend_kneel'
                                        ? 640
                                        : ev.actionKind === 'bonk'
                                          ? 580
                                          : ev.actionKind === 'cleave' || ev.spellId === 'knight_radiant_cleave'
                                            ? 540
                                            : 500
                : ev.kind === 'block' || ev.kind === 'dodge'
                  ? 720
                  : ev.kind === 'levelup' || ev.kind === 'skillup'
                    ? 1350
                    : ev.kind === 'gold_pickup'
                      ? 920
                      : 880;
      const isClassicForSource =
        this.self?.combatFeel?.mode === 'classic' && ev.sourcePlayerId === this.self?.id;
      const delayMs =
        !isClassicForSource && ev.kind === 'slash'
          ? ev.actionKind === 'holy_smite'
            ? 190
            : ev.actionKind === 'bonk'
              ? 170
              : ev.actionKind === 'crushing_breaker'
                ? 150
                : ev.actionKind === 'crimson_rend' || ev.actionKind === 'zerk_heavy_chop'
                  ? 135
                  : ev.actionKind === 'paladin_sun_chop' || ev.actionKind === 'zerk_wide_rip'
                    ? 110
                    : ev.actionKind === 'aegis_strike' || ev.actionKind === 'paladin_shield_bash'
                      ? 95
                      : ev.actionKind === 'poke'
                        ? 102
                        : ev.actionKind === 'lance_flurry'
                          ? 45
                          : ev.actionKind === 'swipe_l' || ev.actionKind === 'bash' || ev.actionKind === 'paladin_cut'
                            ? 74
                            : ev.actionKind === 'swipe_r'
                              ? 70
                              : ev.actionKind === 'cleave' || ev.actionKind === 'bash_spin'
                                ? 72
                                : 0
          : !isClassicForSource && ev.kind === 'aoe'
            ? ev.actionKind === 'holy_smite'
              ? 185
              : ev.actionKind === 'crushing_breaker'
                ? 145
                : ev.actionKind === 'crimson_rend'
                  ? 135
                  : ev.actionKind === 'aegis_strike'
                    ? 95
                    : ev.actionKind === 'cleave'
                      ? 72
                      : ev.actionKind === 'lance_flurry'
                        ? 45
                        : 0
            : 0;
      const levelUpSpec = classifyLevelUpCelebration(ev);
      if (levelUpSpec) {
        let trackedPlayerId: string | null = ev.sourcePlayerId ?? ev.targetPlayerId ?? null;
        if (!trackedPlayerId && this.snapshot) {
          let bestDist = 1.05;
          for (const p of this.snapshot.players) {
            const d = Math.hypot(p.x - ev.toX, p.y - ev.toY);
            if (d <= bestDist) {
              bestDist = d;
              trackedPlayerId = p.id;
            }
          }
        }
        if (!trackedPlayerId && this.self && Math.hypot(this.self.x - ev.toX, this.self.y - ev.toY) <= 1.05) {
          trackedPlayerId = this.self.id;
        }

        let stackedCount = 0;
        let suppressBeam = false;
        for (const existing of this.levelUpCelebrations) {
          if (now - existing.createdAt >= existing.durationMs * 0.72) continue;
          const sameTarget =
            (trackedPlayerId && existing.trackedPlayerId === trackedPlayerId) ||
            Math.hypot(existing.worldX - ev.toX, existing.worldY - ev.toY) <= 0.65;
          if (!sameTarget) continue;
          stackedCount += 1;
          if (!existing.suppressBeam) {
            if (levelUpSpec.tier === 'grand' && existing.tier === 'skill') {
              existing.suppressBeam = true;
            } else {
              suppressBeam = true;
            }
          }
        }

        this.levelUpCelebrations.push({
          ...levelUpSpec,
          id: ev.id,
          trackedPlayerId,
          worldX: ev.toX,
          worldY: ev.toY,
          createdAt: now,
          seed: hashCelebrationSeed(`${ev.id}:${ev.text ?? ''}`),
          bannerYOffsetPx: stackedCount * 22,
          suppressBeam
        });
        if (this.levelUpCelebrations.length > 16) {
          this.levelUpCelebrations.splice(0, this.levelUpCelebrations.length - 16);
        }

        const isNearSelf =
          !this.self ||
          trackedPlayerId === this.self.id ||
          Math.hypot(this.self.x - ev.toX, this.self.y - ev.toY) <= 8;
        if (isNearSelf) {
          this.triggerCameraShake(
            levelUpSpec.tier === 'grand' ? 3.1 : 1.7,
            levelUpSpec.tier === 'grand' ? 165 : 105
          );
        }
        continue;
      }

      this.effects.push({ ...ev, createdAt: now, durationMs, delayMs });
      if (this.effects.length > 120) {
        this.effects.splice(0, this.effects.length - 120);
      }

      if (ev.kind === 'chop' && this.snapshot) {
        const hitNode = this.snapshot.resourceNodes.find(
          (n) =>
            (n.kind === 'tree' ||
              n.kind === 'ore_vein' ||
              n.kind === 'herb_patch' ||
              n.kind === 'rune_essence_rock') &&
            Math.abs(n.x - ev.toX) < 0.6 &&
            Math.abs(n.y - ev.toY) < 0.6
        );
        if (hitNode) {
          const hitDir = ev.fromX <= hitNode.x ? 1 : -1;
          this.nodeHitShake.set(hitNode.id, {
            at: now,
            dir: hitDir,
            kind:
              hitNode.kind === 'tree'
                ? 'tree'
                : hitNode.kind === 'ore_vein'
                  ? 'ore'
                  : hitNode.kind === 'herb_patch'
                    ? 'herb'
                    : 'essence'
          });
          if (hitNode.kind === 'tree') {
            const prevNotch = this.treeChopNotchHits.get(hitNode.id);
            const isFresh = !prevNotch || now - prevNotch.lastAt > 25_000;
            this.treeChopNotchHits.set(hitNode.id, {
              count: isFresh ? 1 : Math.min(8, prevNotch.count + 1),
              dir: hitDir,
              lastAt: now
            });
          }
        }
      }

      const isSelfSource = Boolean(this.self && ev.sourcePlayerId === this.self.id);

      // Tier-scaled tactile screen shake for heavy Lv.30/34 Paladin & Berserker abilities!
      if (isSelfSource && (ev.kind === 'aoe' || ev.kind === 'slash')) {
        if (ev.spellId === 'paladin_holy_smite' && ev.kind === 'aoe') {
          this.triggerCameraShake(ev.mutatorId === 'pld_mut_smite_pillar' ? 5.4 : 4.2, 190);
        } else if (ev.spellId === 'paladin_divine_aegis' && ev.kind === 'aoe') {
          this.triggerCameraShake(3.2, 150);
        } else if (ev.spellId === 'berserker_whirlwind' && ev.kind === 'aoe') {
          this.triggerCameraShake(ev.mutatorId === 'bsk_mut_whirl_vortex' ? 4.4 : 3.4, 210);
        } else if (ev.spellId === 'berserker_bloodlust' && ev.kind === 'aoe') {
          this.triggerCameraShake(3.8, 170);
        } else if (ev.spellId === 'berserker_crimson_rend' && ev.kind === 'slash') {
          this.triggerCameraShake(3.6, 145);
        } else if (ev.spellId === 'knight_crushing_breaker' && ev.kind === 'aoe') {
          this.triggerCameraShake(3.4, 140);
        } else if (ev.spellId === 'knight_war_cry' && ev.kind === 'aoe') {
          this.triggerCameraShake(2.2, 110);
        }
      }

      // Tactile combat hit feel: boot lunge dust, micro-hitstop, camera thump & directional pixel sparks!
      if (ev.kind === 'crit') {
        this.triggerCameraShake(3.2, 130);
        if (weightySelf && isSelfSource && this.snapshot) {
          this.hitstopFrozenServerNow =
            this.snapshot.serverTime + Math.min(80, Math.max(0, now - this.snapshotReceivedAt));
          this.hitstopFrozenLocalNow = now;
          this.hitstopUntil = Math.max(this.hitstopUntil, now + 52);
        }
        for (let i = 0; i < 7; i++) {
          const ang = (Math.PI * 2 * i) / 7 + Math.random() * 0.4;
          const spd = 0.85 + Math.random() * 1.05;
          this.trails.push({
            x: ev.toX + 0.5,
            y: ev.toY + 0.42,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 0.38,
            size: 3.0,
            color: i % 2 === 0 ? '#fff3b0' : '#ff9800',
            createdAt: now,
            durationMs: 280
          });
        }
      } else if (ev.kind === 'warning' && ev.text === 'STUNNED!') {
        audio.playHeavyStun();
        this.triggerCameraShake(3.8, 150);
        if (weightySelf && this.snapshot) {
          this.hitstopFrozenServerNow =
            this.snapshot.serverTime + Math.min(80, Math.max(0, now - this.snapshotReceivedAt));
          this.hitstopFrozenLocalNow = now;
          this.hitstopUntil = Math.max(this.hitstopUntil, now + 64);
        }
        for (let i = 0; i < 10; i++) {
          const ang = (Math.PI * 2 * i) / 10 + Math.random() * 0.2;
          const spd = 1.05 + Math.random() * 1.25;
          this.trails.push({
            x: ev.toX + 0.5,
            y: ev.toY + 0.65,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 0.35,
            size: i % 2 === 0 ? 3.4 : 2.6,
            color: i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#fde047' : '#f59e0b',
            createdAt: now,
            durationMs: 340
          });
        }
      } else if (ev.kind === 'block' && ev.text === 'PARRY!') {
        audio.playShieldBlock();
        this.triggerCameraShake(2.8, 120);
        if (weightySelf && this.snapshot) {
          this.hitstopFrozenServerNow =
            this.snapshot.serverTime + Math.min(80, Math.max(0, now - this.snapshotReceivedAt));
          this.hitstopFrozenLocalNow = now;
          this.hitstopUntil = Math.max(this.hitstopUntil, now + 44);
        }
        for (let i = 0; i < 8; i++) {
          const ang = (Math.PI * 2 * i) / 8 + Math.random() * 0.25;
          const spd = 0.95 + Math.random() * 1.1;
          this.trails.push({
            x: ev.toX + 0.5,
            y: ev.toY + 0.45,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 0.32,
            size: i % 2 === 0 ? 3.2 : 2.6,
            color: i % 2 === 0 ? '#ffffff' : '#facc15',
            createdAt: now,
            durationMs: 300
          });
        }
      } else if (weightySelf && ev.kind === 'damage' && ev.text && !ev.text.startsWith('-') && this.self?.classId === 'knight') {
        // Every single melee connect (even on a Lv.1 Slime!) gets crisp micro-hitstop & directional cut sparks!
        const distFromSelf = Math.hypot(ev.toX - this.self.x, ev.toY - this.self.y);
        if (distFromSelf <= 2.9 && this.snapshot) {
          const estServerNow = this.getEstimatedServerNow(now);
          const vis = this.combatPredictor.getVisualCombatAction(
            this.self,
            this.self.combatAction ?? null,
            estServerNow,
            now,
            false,
            now,
            estServerNow
          );
          const curKind = vis.action?.kind ?? this.self.combatAction?.kind;
          const isHeavy =
            curKind === 'poke' ||
            curKind === 'bonk' ||
            curKind === 'cleave' ||
            curKind === 'paladin_shield_bash' ||
            curKind === 'paladin_sun_chop' ||
            curKind === 'zerk_wide_rip' ||
            curKind === 'zerk_heavy_chop' ||
            curKind === 'crushing_breaker';
          this.hitstopFrozenServerNow = estServerNow;
          this.hitstopFrozenLocalNow = now;
          this.hitstopUntil = Math.max(this.hitstopUntil, now + (isHeavy ? 48 : 30));
          this.triggerCameraShake(isHeavy ? 2.4 : 1.35, isHeavy ? 105 : 70);
          const cutAng = Math.atan2(ev.toY - this.self.y, ev.toX - this.self.x);
          for (let i = 0; i < (isHeavy ? 6 : 4); i++) {
            const spread = (Math.random() - 0.5) * 1.15;
            const spd = 0.9 + Math.random() * 1.15;
            this.trails.push({
              x: ev.toX + 0.5,
              y: ev.toY + 0.44,
              vx: Math.cos(cutAng + spread) * spd,
              vy: Math.sin(cutAng + spread) * spd - 0.25,
              size: isHeavy ? 3.0 : 2.5,
              color: i === 0 ? '#ffffff' : i % 2 === 0 ? '#fef08a' : '#f59e0b',
              createdAt: now,
              durationMs: 220
            });
          }
        }
      } else if (weightySelf && ev.actionKind === 'bonk' && ev.kind === 'aoe') {
        this.triggerCameraShake(4.8, 195);
        if (isSelfSource) audio.playSwordSwing(undefined, 'bonk');
        for (let i = 0; i < 12; i++) {
          const ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.25;
          const spd = 0.9 + Math.random() * 1.25;
          this.trails.push({
            x: ev.toX + 0.5,
            y: ev.toY + 0.68,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd * 0.55 - 0.35,
            size: i % 2 === 0 ? 3.5 : 2.8,
            color: i % 3 === 0 ? '#fde047' : i % 3 === 1 ? '#d6b88d' : '#a17f59',
            createdAt: now,
            durationMs: 380
          });
        }
      } else if (weightySelf && ev.actionKind === 'circle' && ev.kind === 'aoe') {
        this.triggerCameraShake(3.6, 175);
        if (isSelfSource) audio.playSwordSwing(undefined, 'circle');
        for (let i = 0; i < 14; i++) {
          const ang = (Math.PI * 2 * i) / 14;
          this.trails.push({
            x: ev.fromX + 0.5 + Math.cos(ang) * 0.45,
            y: ev.fromY + 0.78 + Math.sin(ang) * 0.25,
            vx: Math.cos(ang) * 1.25,
            vy: -0.75 - Math.random() * 0.5,
            size: 3.2,
            color: i % 2 === 0 ? '#fef08a' : '#facc15',
            createdAt: now,
            durationMs: 460
          });
        }
      } else if (weightySelf && ev.actionKind === 'focus' && ev.kind === 'aoe') {
        if (isSelfSource) audio.playSwordSwing(undefined, 'focus');
        for (let i = 0; i < 10; i++) {
          const ang = (Math.PI * 2 * i) / 10;
          this.trails.push({
            x: ev.fromX + 0.5 + Math.cos(ang) * 0.72,
            y: ev.fromY + 0.55 + Math.sin(ang) * 0.32,
            vx: -Math.cos(ang) * 0.95,
            vy: -Math.sin(ang) * 0.4 - 0.35,
            size: 2.8,
            color: i % 2 === 0 ? '#4de3c1' : '#ffffff',
            createdAt: now,
            durationMs: 360
          });
        }
      } else if (weightySelf && ev.kind === 'slash') {
        // Kick up crisp ground dust behind planted back boot to sell the physical lunge effort!
        const dirAng = ev.angle ?? Math.atan2(ev.toY - ev.fromY, ev.toX - ev.fromX);
        const isHeavySlash =
          ev.actionKind === 'cleave' ||
          ev.actionKind === 'zerk_wide_rip' ||
          ev.actionKind === 'zerk_heavy_chop' ||
          ev.actionKind === 'paladin_sun_chop' ||
          ev.actionKind === 'crushing_breaker';
        const dustCount = isHeavySlash ? 7 : ev.actionKind === 'poke' || ev.actionKind === 'paladin_shield_bash' ? 5 : 3;
        for (let i = 0; i < dustCount; i++) {
          const backAng =
            ev.actionKind === 'cleave'
              ? (i / dustCount) * Math.PI * 2
              : dirAng + Math.PI + (Math.random() - 0.5) * 0.9;
          const spd = 0.55 + Math.random() * 0.65;
          this.trails.push({
            x: ev.fromX + 0.5 + Math.cos(backAng) * 0.22,
            y: ev.fromY + 0.92,
            vx: Math.cos(backAng) * spd,
            vy: -0.18 - Math.random() * 0.22,
            size: isHeavySlash ? 3.2 : 2.6,
            color:
              ev.actionKind === 'zerk_wide_rip' || ev.actionKind === 'zerk_heavy_chop'
                ? i % 2 === 0
                  ? '#fb923c'
                  : '#b91c1c'
                : ev.actionKind === 'cleave' || ev.actionKind === 'paladin_sun_chop'
                  ? i % 2 === 0
                    ? '#fde047'
                    : '#d6c6ac'
                  : '#d6c6ac',
            createdAt: now,
            durationMs: 280
          });
        }
        if (ev.actionKind === 'cleave') {
          this.triggerCameraShake(3.2, 125);
          if (isSelfSource) audio.playSwordSwing(undefined, 'cleave');
        } else if (ev.actionKind === 'zerk_heavy_chop' || ev.actionKind === 'paladin_sun_chop') {
          this.triggerCameraShake(2.8, 125);
        } else if (ev.actionKind === 'poke' || ev.actionKind === 'paladin_shield_bash' || ev.actionKind === 'zerk_wide_rip') {
          this.triggerCameraShake(2.0, 95);
        }
      } else if (ev.kind === 'aoe' && (ev.radius ?? 0) >= 2.2) {
        this.triggerCameraShake(4.0, 175);
      } else if (ev.kind === 'levelup') {
        this.triggerCameraShake(2.6, 150);
      }
      if (this.trails.length > 160) {
        this.trails.splice(0, this.trails.length - 160);
      }

      // Live Training Golem DPS tracker (rolling 5-second window + peak hit!)
      if (dummy && (ev.kind === 'damage' || ev.kind === 'crit') && ev.text) {
        const cleanNum = Number(ev.text.replace(/[^0-9]/g, ''));
        if (
          Number.isFinite(cleanNum) &&
          cleanNum > 0 &&
          !ev.text.startsWith('-') &&
          Math.hypot(ev.toX - dummy.x, ev.toY - dummy.y) <= 1.25
        ) {
          if (now - this.dummyLastHitAt > 6500) {
            this.dummyHits = [];
            this.dummyPeak = 0;
          }
          this.dummyHits.push({ amount: cleanNum, at: now, isCrit: ev.kind === 'crit' });
          if (cleanNum > this.dummyPeak) this.dummyPeak = cleanNum;
          this.dummyLastHitAt = now;
        }
      }
    }
  }

  pushChatBubble(msg: ChatMessage): void {
    if (msg.channel !== 'global' && msg.channel !== 'party' && msg.channel !== 'guild') return;
    const text = msg.text.trim();
    if (!text) return;

    const matchedId =
      msg.senderId ?? this.snapshot?.players.find((p) => p.name === msg.sender)?.id ?? msg.sender;
    const durationMs = Math.min(7500, 5200 + text.length * 22);
    this.chatBubbles.set(matchedId, {
      text,
      channel: msg.channel,
      createdAt: performance.now(),
      durationMs
    });
  }

  pushEmote(playerId: string, emoteId: EmoteId): void {
    if (!EMOTE_DEFS[emoteId]) return;
    this.emotes.set(playerId, {
      emoteId,
      createdAt: performance.now(),
      durationMs: 3200
    });
    audio.playEmotePop();
  }

  setOnFrameRendered(cb: (() => void) | null): void {
    this.onFrameRendered = cb;
  }

  private scheduleRenderLoop(): void {
    if (this.rafId !== null || this.renderPaused) return;
    this.lastFrameTime = performance.now();
    const loop = (now: number) => {
      if (this.renderPaused) {
        this.rafId = null;
        return;
      }
      this.render(now);
      this.onFrameRendered?.();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  setRenderPaused(paused: boolean): void {
    if (this.renderPaused === paused) return;
    this.renderPaused = paused;
    if (paused) {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    } else if (this.renderLoopStarted) {
      this.scheduleRenderLoop();
    }
  }

  start(): void {
    this.renderLoopStarted = true;
    this.scheduleRenderLoop();
  }

  stop(): void {
    this.renderLoopStarted = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.chatBubbles.clear();
    this.emotes.clear();
    audio.setFloatingActive(false);
  }

  private updateLocalPosition(
    id: string,
    authX: number,
    authY: number,
    dtSec: number,
    prevFrameNow: number,
    now: number
  ): VisualPos {
    let cur = this.smoothPos.get(id);
    if (!cur) {
      cur = { x: authX, y: authY };
      this.smoothPos.set(id, cur);
      return cur;
    }

    const serverNow = this.getEstimatedServerNow(now);
    const rawDrift = Math.hypot(authX - cur.x, authY - cur.y);

    // 1. Predicted Dodge Roll / Nimble Step: glide smoothly at 60/120fps on frame 0
    if (this.connected && this.map && this.combatPredictor.isPredictedDashActive(now)) {
      if (rawDrift > 7.0) {
        cur.x = authX;
        cur.y = authY;
        return cur;
      }
      const stepped = this.combatPredictor.stepPredictedDash(this.map, cur.x, cur.y, dtSec, now);
      cur.x = stepped.x;
      cur.y = stepped.y;
      return cur;
    }

    const stickVx = this.predictedStickVx;
    const stickVy = this.predictedStickVy;
    const stickMag = Math.hypot(stickVx, stickVy);
    const baseSpeedMult = this.self
      ? this.combatPredictor.getBaseMoveSpeedMultiplier(this.self, serverNow)
      : 1;
    const effMult = this.self
      ? this.combatPredictor.getEffectiveMoveSpeedMultiplier(this.self, serverNow, now)
      : 1;
    const liveActionMult = baseSpeedMult > 0.001 ? Math.max(0, Math.min(1, effMult / baseSpeedMult)) : 1;

    // 2. Post-blink / post-dodge confirmation grace: keep allowing forward stick movement
    // without letting stale pre-mobility snapshots yank the hero backward while awaiting server confirmation.
    if (this.connected && this.map && this.combatPredictor.isInMobilityGrace(now)) {
      if (rawDrift > 7.5) {
        cur.x = authX;
        cur.y = authY;
        return cur;
      }
      const stepped = this.moveReconciler.stepLocalMovement(
        this.map,
        cur.x,
        cur.y,
        prevFrameNow,
        now,
        baseSpeedMult,
        liveActionMult
      );
      cur.x = stepped.x;
      cur.y = stepped.y;
      return cur;
    }

    // 3. Sub-frame exact 60/120fps local movement prediction using the exact network-sent stick
    // history + predicted combatAction speed windows (zero curve or frame-boundary drift).
    const isServerDashingOrBlink = Boolean(
      this.self &&
        this.snapshot &&
        this.snapshot.serverTime < this.self.invulnUntil &&
        !this.combatPredictor.isPredictedInvuln(now) &&
        stickMag < 0.05
    );
    let forwardStepDist = 0;
    if (this.connected && this.map && !isServerDashingOrBlink) {
      const stepped = this.moveReconciler.stepLocalMovement(
        this.map,
        cur.x,
        cur.y,
        prevFrameNow,
        now,
        baseSpeedMult,
        liveActionMult
      );
      cur.x = stepped.x;
      cur.y = stepped.y;
      forwardStepDist = stepped.movedDist;
    }

    if (!this.map) {
      if (rawDrift > 2.2) {
        cur.x = authX;
        cur.y = authY;
      } else {
        const blend = 1 - Math.exp(-16 * dtSec);
        cur.x += (authX - cur.x) * blend;
        cur.y += (authY - cur.y) * blend;
      }
      return cur;
    }

    // 4. Exact server-elapsed ACK-bounded reconciliation with non-backward pace-trim blending
    const recon = this.moveReconciler.computeReconciliationTarget({
      map: this.map,
      curX: cur.x,
      curY: cur.y,
      authX,
      authY,
      liveStickVx: stickVx,
      liveStickVy: stickVy,
      baseSpeedMult,
      nowMs: now,
      snapshotReceivedAtMs: this.snapshotReceivedAt || now,
      snapshotServerTimeMs: this.snapshot?.serverTime,
      rttMs: this.estimatedRttMs,
      isServerDashingOrBlink
    });

    const reconciled = applySmoothReconciliation({
      map: this.map,
      curX: cur.x,
      curY: cur.y,
      authX,
      authY,
      recon,
      dtSec,
      stickVx,
      stickVy,
      forwardStepDist
    });
    cur.x = reconciled.x;
    cur.y = reconciled.y;

    return cur;
  }

  private getInterpolated(id: string, tx: number, ty: number, dtSec: number): VisualPos {
    let cur = this.smoothPos.get(id);
    if (!cur) {
      cur = { x: tx, y: ty };
      this.smoothPos.set(id, cur);
      return cur;
    }
    const dx = tx - cur.x;
    const dy = ty - cur.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      cur.x = tx;
      cur.y = ty;
    } else {
      const blend = 1 - Math.exp(-16 * dtSec);
      cur.x += dx * blend;
      cur.y += dy * blend;
    }
    return cur;
  }

  triggerPetHeart(ownerId: string, petId: PetId): void {
    const PET_SPEECH: Record<PetId, string> = {
      valen_pup: '*woof!*',
      wheaten_terrier: '*arf!*',
      balinese_cat: '*purr!*',
      orange_cat: '*mrrp!*',
      cornish_rex: '*purr!*',
      silver_heron: '*chirp!*',
      timber_beaver: '*chomp!*',
      quarry_golem: '*clink!*',
      hearth_fox: '*yip!*',
      forge_sprite: '*crackle!*',
      dewdrop_frog: '*ribbit!*',
      rune_owl: '*hoot!*',
      mini_rift_fiend: '*zzt!*',
      slayer_imp: '*hehe!*'
    };
    this.petReactions.set(ownerId, {
      text: PET_SPEECH[petId] ?? '*happy!*',
      createdAt: performance.now(),
      durationMs: 1700,
      hearts: [
        { dx: -9, dy: -6, speed: 24, delay: 0 },
        { dx: 8, dy: -10, speed: 28, delay: 110 },
        { dx: 0, dy: -4, speed: 32, delay: 220 }
      ]
    });
  }

  pickAtScreen(clientX: number, clientY: number): TapPickResult | null {
    if (!this.map || !this.snapshot) return null;
    const ts = this.tileSize;
    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const viewW = rect.width;
    const viewH = rect.height;

    const mm = this.lastMinimapBounds;
    if (this.showMinimap && mm && sx >= mm.x && sx <= mm.x + mm.w && sy >= mm.y && sy <= mm.y + mm.h) {
      return { kind: 'minimap' };
    }

    const worldPxX = sx + (this.camX - viewW / 2);
    const worldPxY = sy + (this.camY - viewH / 2);
    const tileX = Math.floor(worldPxX / ts);
    const tileY = Math.floor(worldPxY / ts);

    for (const mon of this.snapshot.monsters) {
      const vp = this.smoothPos.get(mon.id) ?? { x: mon.x, y: mon.y };
      const cx = (vp.x + 0.5) * ts;
      const cy = (vp.y + 0.5) * ts;
      const hitRadius = mon.isBoss ? ts * 0.95 : ts * 0.74;
      if (Math.hypot(worldPxX - cx, worldPxY - cy) <= hitRadius) {
        return { kind: 'monster', monster: mon };
      }
    }

    for (const npc of this.snapshot.npcs) {
      const isBoard = npc.role === 'quest_board';
      const live = !isBoard ? this.npcLiveStates.get(npc.id) : undefined;
      const nx = live && live.zoneId === this.map.id ? live.x : npc.x;
      const ny = live && live.zoneId === this.map.id ? live.y : npc.y;
      const cx = (nx + 0.5) * ts;
      const cy = (ny + (isBoard ? 0.36 : 0.5)) * ts;
      if (Math.hypot(worldPxX - cx, worldPxY - cy) <= ts * (isBoard ? 0.96 : 0.78)) {
        return { kind: 'npc', npc };
      }
    }

    // Tap your active follower pet to pet it!
    if (this.self?.activePetId) {
      const petPos = this.petTrailPos.get(this.self.id);
      if (petPos) {
        const pcx = (petPos.x + 0.47) * ts;
        const pcy = (petPos.y + 0.65) * ts;
        if (Math.hypot(worldPxX - pcx, worldPxY - pcy) <= ts * 0.52) {
          return { kind: 'pet', petId: this.self.activePetId, ownerId: this.self.id };
        }
      }
    }

    for (const other of this.snapshot.players) {
      if (this.self && other.id === this.self.id) continue;
      const vp = this.smoothPos.get(other.id) ?? { x: other.x, y: other.y };
      const cx = (vp.x + 0.5) * ts;
      const cy = (vp.y + 0.5) * ts;
      if (Math.hypot(worldPxX - cx, worldPxY - cy) <= ts * 0.72) {
        return { kind: 'player', player: other };
      }
    }

    for (const ob of this.snapshot.obelisks) {
      const cx = (ob.x + 0.5) * ts;
      const cy = (ob.y + 0.5) * ts;
      if (Math.hypot(worldPxX - cx, worldPxY - cy) <= ts * 0.74) {
        return { kind: 'obelisk', obelisk: ob };
      }
    }

    for (const shrine of this.snapshot.shrines ?? []) {
      if (shrine.used) continue;
      const cx = (shrine.x + 0.5) * ts;
      const cy = (shrine.y + 0.5) * ts;
      if (Math.hypot(worldPxX - cx, worldPxY - cy) <= ts * 0.8) {
        return { kind: 'shrine', shrine };
      }
    }

    for (const qProp of this.snapshot.questProps ?? []) {
      const cx = (qProp.x + 0.5) * ts;
      const cy = (qProp.y + 0.5) * ts;
      if (Math.hypot(worldPxX - cx, worldPxY - cy) <= ts * 0.82) {
        return { kind: 'quest_prop', prop: qProp };
      }
    }

    for (const chest of this.snapshot.pqBonusChests ?? []) {
      if (chest.opened) continue;
      const cx = (chest.x + 0.5) * ts;
      const cy = (chest.y + 0.5) * ts;
      if (Math.hypot(worldPxX - cx, worldPxY - cy) <= ts * 0.8) {
        return { kind: 'pq_chest', chest };
      }
    }

    for (const node of this.snapshot.resourceNodes ?? []) {
      const cx = (node.x + 0.5) * ts;
      const cy = (node.y + 0.5) * ts;
      const hitR = node.kind === 'tree' ? ts * 0.8 : ts * 0.76;
      if (Math.hypot(worldPxX - cx, worldPxY - cy) <= hitR) {
        return { kind: 'node', node };
      }
    }

    // Check tiny roadside zone & building signposts BEFORE portal rects so tapping a signpost opens info without warping
    for (const portal of this.snapshot.portals) {
      if (
        portal.style === 'boat' ||
        portal.style === 'lair' ||
        portal.style === 'orb' ||
        (portal.style === 'door' && this.map.isInterior)
      ) {
        continue;
      }
      const sp = getPortalSignpostPos(this.map, portal);
      const sx = sp.x * ts;
      const sy = (sp.y - 0.28) * ts;
      const hitR = portal.style === 'door' ? Math.max(18, ts * 0.46) : Math.max(22, ts * 0.58);
      if (Math.hypot(worldPxX - sx, worldPxY - sy) <= hitR) {
        return { kind: 'signpost', portal, worldX: sp.x, worldY: sp.y };
      }
    }

    for (const portal of this.snapshot.portals) {
      const r = getPortalRect(portal);
      const padX = portal.style === 'lair' && !this.map.isInterior ? 0.32 * ts : 0;
      const padTop = portal.style === 'lair' && !this.map.isInterior ? 0.65 * ts : 0;
      const padBot = portal.style === 'lair' && !this.map.isInterior ? 0.22 * ts : 0;
      if (
        worldPxX >= r.minX * ts - padX &&
        worldPxX <= r.maxX * ts + padX &&
        worldPxY >= r.minY * ts - padTop &&
        worldPxY <= r.maxY * ts + padBot
      ) {
        return { kind: 'portal', portal };
      }
    }

    for (const loot of this.snapshot.loot) {
      const cx = (loot.x + 0.5) * ts;
      const cy = (loot.y + 0.5) * ts;
      if (Math.hypot(worldPxX - cx, worldPxY - cy) <= ts * 0.68) {
        return { kind: 'loot', loot };
      }
    }

    if (tileX >= 0 && tileY >= 0 && tileX < this.map.width && tileY < this.map.height) {
      return { kind: 'tile', x: tileX, y: tileY };
    }
    return null;
  }

  setSelectedSignpostPortalId(portalId: string | null): void {
    this.selectedSignpostPortalId = portalId;
  }

  getSignpostScreenPos(portalId: string): { x: number; y: number } | null {
    if (!this.map || !this.snapshot) return null;
    const portal = this.snapshot.portals.find((p) => p.id === portalId);
    if (!portal || portal.style === 'boat' || portal.style === 'lair' || (portal.style === 'door' && this.map.isInterior)) return null;
    const sp = getPortalSignpostPos(this.map, portal);
    const ts = this.tileSize;
    const worldPxX = Math.round(sp.x * ts);
    const worldPxY = Math.round(sp.y * ts) - 0.55 * ts;
    if (this.hasRenderTransform) {
      return {
        x: this.lastCanvasLeft + worldPxX + this.lastOffsetX,
        y: this.lastCanvasTop + worldPxY + this.lastOffsetY
      };
    }
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: rect.left + worldPxX - (this.camX - rect.width / 2),
      y: rect.top + worldPxY - (this.camY - rect.height / 2)
    };
  }

  private render(_rafNow: number): void {
    // Use performance.now() consistently (matching recordNetworkMoveStick & setSnapshot) so
    // Safari rAF vsync timestamp offsets (±8-16ms) never introduce frame-to-frame prediction jitter.
    const now = performance.now();
    const prevFrameNow = this.lastFrameTime > 0 ? this.lastFrameTime : now - 1000 / 60;
    const rawDtSec = Math.max(0.001, (now - prevFrameNow) / 1000);
    const dtSec = Math.min(0.05, rawDtSec);
    const moveDtSec = Math.min(0.12, rawDtSec);
    this.lastFrameTime = now;

    const ctx = this.ctx;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (this.canvasRectW < 1 || this.canvasRectH < 1) {
      this.resize();
    }
    const viewW = this.canvasRectW >= 1 ? this.canvasRectW : window.visualViewport?.width || window.innerWidth || 320;
    const viewH = this.canvasRectH >= 1 ? this.canvasRectH : window.visualViewport?.height || window.innerHeight || 320;
    this.syncCanvasSize(viewW, viewH, dpr);
    const ts = this.tileSize;

    // Clear the full physical backing buffer in identity space so stale pixels from a
    // prior orientation or resize transition can never persist or smear into the frame.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#122132';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(this.canvas.width / viewW, 0, 0, this.canvas.height / viewH, 0, 0);

    if (!this.map || !this.snapshot || !this.self) return;

    const selfPos = this.updateLocalPosition(
      this.self.id,
      this.self.x,
      this.self.y,
      moveDtSec,
      prevFrameNow,
      now
    );
    const mapPxW = this.map.width * ts;
    const mapPxH = this.map.height * ts;
    const clampedTarget = clampCameraPosition({
      rawX: (selfPos.x + 0.5) * ts,
      rawY: (selfPos.y + 0.5) * ts,
      mapPxW,
      mapPxH,
      viewW,
      viewH
    });
    if (!this.camInitialized) {
      this.camX = clampedTarget.x;
      this.camY = clampedTarget.y;
      this.camInitialized = true;
    } else {
      const camBlend = 1 - Math.exp(-12 * dtSec);
      const blended = clampCameraPosition({
        rawX: this.camX + (clampedTarget.x - this.camX) * camBlend,
        rawY: this.camY + (clampedTarget.y - this.camY) * camBlend,
        mapPxW,
        mapPxH,
        viewW,
        viewH
      });
      this.camX = blended.x;
      this.camY = blended.y;
    }

    let shakeX = 0;
    let shakeY = 0;
    if (now < this.shakeUntil && this.shakeAmp > 0) {
      const rem = Math.max(0, (this.shakeUntil - now) / Math.max(1, this.shakeDuration));
      const mag = this.shakeAmp * rem * rem;
      shakeX = Math.sin(now * 0.085) * mag;
      shakeY = Math.cos(now * 0.11) * mag;
    }

    const offsetX = viewW / 2 - this.camX + shakeX;
    const offsetY = viewH / 2 - this.camY + shakeY;

    // Biome-themed parallax sky, horizon clouds & floating vista whenever any map edge enters view
    const revealsBackdrop =
      offsetX > 0 || offsetY > 0 || offsetX + mapPxW < viewW || offsetY + mapPxH < viewH;
    if (revealsBackdrop) {
      this.drawZoneBackdrop(ctx, viewW, viewH, now);
    }

    this.lastCanvasLeft = this.canvasRectLeft;
    this.lastCanvasTop = this.canvasRectTop;
    this.lastOffsetX = offsetX;
    this.lastOffsetY = offsetY;
    this.hasRenderTransform = true;
    this.deferredAdditiveHalos.length = 0;

    ctx.save();
    ctx.translate(offsetX, offsetY);
    enableSharpSmoothing(ctx);

    // 1. Continuous Organic 16-Bit Terrain + Curved Water Underlay + Floating-Island Rim
    //    Baked once per zone at fixed native 32px tile resolution (cuts iOS Safari GPU backing memory ~85%
    //    and eliminates zoom re-bake hitches), then viewport-staged at integer 2x/3x and blitted via
    //    sharp-bilinear filtering for crisp texel interiors with zero scroll shimmer or jagged edges.
    const terrainBakeTs = this.ensureTerrainCache();
    const terrainScale = ts / terrainBakeTs;

    const minTileX = Math.max(0, Math.floor((this.camX - viewW / 2) / ts) - 2);
    const maxTileX = Math.min(this.map.width - 1, Math.ceil((this.camX + viewW / 2) / ts) + 2);
    const minTileY = Math.max(0, Math.floor((this.camY - viewH / 2) / ts) - 2);
    const maxTileY = Math.min(this.map.height - 1, Math.ceil((this.camY + viewH / 2) / ts) + 2);

    const tileAtlas = this.atlas.tileAtlas;
    const sceneryAtlas = this.atlas.sceneryAtlas;
    const isValenhold = this.map.id === 'valenhold';
    const isCaldera = this.map.id === 'obsidian_caldera' || this.map.id === 'caldera_core';
    const waterFrame = Math.floor(now / 340) % tileAtlas.waterFrames.length;
    const fountainFrame = Math.floor(now / 320) % tileAtlas.fountainFrames.length;
    const brazierFrame = Math.floor(now / 180) % sceneryAtlas.brazierFrames.length;

    // 1A. Clipped live animated water / caldera magma underlay shining straight through curved shoreline cutouts!
    if (!this.map.isInterior && this.terrainWaterUnderlayTiles.length > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, this.map.width * ts, this.map.height * ts);
      ctx.clip();
      const pxU = Math.max(2, Math.round(ts / 24));
      const wGlint1 = Math.round(ts * 0.26);
      const wGlint2 = Math.round(ts * 0.2);
      const yOffGlint1 = Math.round(ts * 0.28);
      const yOffGlint2 = Math.round(ts * 0.66);
      const xOffGlint2 = Math.round(ts * 0.46);
      for (let i = 0; i < this.terrainWaterUnderlayTiles.length; i++) {
        const entry = this.terrainWaterUnderlayTiles[i];
        const { x, y } = entry;
        if (x < minTileX || x > maxTileX || y < minTileY || y > maxTileY) continue;
        if (isCaldera) {
          const dx = x * ts;
          const dy = y * ts;
          const pulse = 0.5 + 0.5 * Math.sin(now / 520 + (x * 1.1 + y * 0.9));
          ctx.fillStyle = '#7c2d12';
          ctx.fillRect(dx, dy, ts + 0.5, ts + 0.5);
          ctx.fillStyle = '#c2410c';
          ctx.fillRect(dx + 2, dy + 2, ts - 4, ts - 4);
          ctx.fillStyle = pulse > 0.5 ? '#f97316' : '#ea580c';
          const waveY = dy + Math.round(6 + ((now / 140 + x * 5 + y * 3) % (ts - 14)));
          ctx.fillRect(dx + 4, waveY, ts - 8, 5);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(dx + 7 + ((x * 7 + y * 5) % 10), waveY + 1, 7, 2);
          ctx.fillStyle = '#291a16';
          ctx.fillRect(dx + ((x * 11 + y * 3) % (ts - 8)), dy + ((x * 5 + y * 13) % (ts - 6)), 6, 3);
        } else {
          const tileWaterFrame = (waterFrame + hash2d(x, y, 41)) % tileAtlas.waterFrames.length;
          ctx.globalAlpha = 1;
          ctx.drawImage(this.sharp(tileAtlas.waterFrames[tileWaterFrame]), x * ts, y * ts, ts + 0.75, ts + 0.75);
          const dx = x * ts;
          const dy = y * ts;
          const phase = now / 860 + x * 0.73 + y * 1.19;
          const swell = Math.sin(phase);
          const glintAlpha = 0.11 + 0.09 * swell;
          if (glintAlpha > 0.08) {
            const shiftX = Math.round(Math.sin(phase * 0.8) * 3);
            // Luminous drifting aqua caustic wisps (constant hex + globalAlpha — zero string allocations!)
            ctx.fillStyle = '#d0f4ff';
            ctx.globalAlpha = glintAlpha;
            ctx.fillRect(dx + 7 + shiftX, dy + yOffGlint1, wGlint1, pxU);
            ctx.fillRect(dx + xOffGlint2 - shiftX, dy + yOffGlint2, wGlint2, pxU);
            // Occasional warm sunlit star-glint peak on bright wave crests
            if (swell > 0.62 && (hash2d(x, y, 89) & 1) === 0) {
              ctx.fillStyle = '#fffce8';
              ctx.globalAlpha = ((swell - 0.62) / 0.38) * 0.48;
              ctx.fillRect(dx + 9 + shiftX, dy + yOffGlint1, pxU * 2, pxU);
            }
          }

          // Gentle horizontal shallow-water surf wavelets rendered UNDER the baked organic terrain mask,
          // using pre-computed shoreline flags & constant hex fill (zero neighbor lookups or CSS strings!).
          if (entry.hasShore) {
            const surfWave = Math.sin(now / 740 + x * 0.64 + y * 0.52);
            if (surfWave > -0.15) {
              const norm = (surfWave + 0.15) / 1.15;
              const bobX = Math.round(Math.sin(now / 920 + x * 0.9 + y * 0.7) * 2);
              const lapY = Math.round((1 - norm) * pxU);
              const hSeed = entry.hSeed;
              const w1 = Math.round(ts * (0.24 + (hSeed % 3) * 0.05));
              const w2 = Math.round(ts * (0.18 + ((hSeed >> 2) % 3) * 0.04));
              const x1 = dx + Math.round(ts * 0.14) + (hSeed % 5) + bobX;
              const x2 = dx + Math.round(ts * 0.48) - ((hSeed >> 3) % 4) - bobX;
              const y1 = dy + Math.round(ts * (entry.nLand ? 0.28 : entry.sLand ? 0.68 : 0.36)) + (entry.nLand ? lapY : -lapY);
              const y2 = dy + Math.round(ts * (entry.sLand ? 0.56 : 0.64)) + (entry.sLand ? -lapY : lapY);
              ctx.fillStyle = '#e2faff';
              ctx.globalAlpha = 0.12 + 0.24 * Math.sin(norm * Math.PI);
              ctx.fillRect(x1, y1, w1, pxU);
              ctx.fillRect(x2, y2, w2, pxU);
            }
          }
        }
      }
      ctx.restore();
    }

    // 1B. Padded Sharp-Bilinear Viewport Terrain Blit
    //     Stages ONLY the visible viewport crop at exact integer 2x/3x nearest-neighbor once every
    //     ~16 source pixels, then draws smoothly onto the viewport with high-quality bilinear filtering.
    //     Keeps iOS Safari GPU backing memory tiny while eliminating pixel crawl & harsh stairstepping!
    if (this.terrainCacheCanvas) {
      const cacheW = this.terrainCacheCanvas.width;
      const cacheH = this.terrainCacheCanvas.height;
      const originX = -this.terrainCachePadX * terrainScale;
      const originY = -this.terrainCachePadTop * terrainScale;
      const worldLeft = -offsetX;
      const worldTop = -offsetY;
      const preScale = computeTerrainPreScale(terrainScale, dpr);
      const prevStage = this.terrainStageKey === this.terrainCacheKey ? this.terrainStageRect : null;
      const stage = computePaddedStageCrop({
        worldLeft,
        worldTop,
        viewW,
        viewH,
        originX,
        originY,
        terrainScale,
        cacheW,
        cacheH,
        preScale,
        prev: prevStage
      });
      if (stage) {
        const stageW = stage.sw * stage.preScale;
        const stageH = stage.sh * stage.preScale;
        if (!this.terrainStageCanvas) {
          this.terrainStageCanvas = document.createElement('canvas');
          this.terrainStageCtx = this.terrainStageCanvas.getContext('2d');
        }
        const stageCanvas = this.terrainStageCanvas;
        const stageCtx = this.terrainStageCtx;
        if (stageCanvas && stageCtx) {
          const resized = stageCanvas.width !== stageW || stageCanvas.height !== stageH;
          if (resized) {
            stageCanvas.width = stageW;
            stageCanvas.height = stageH;
          }
          if (!stage.reused || resized) {
            stageCtx.clearRect(0, 0, stageW, stageH);
            stageCtx.imageSmoothingEnabled = false;
            stageCtx.drawImage(
              this.terrainCacheCanvas,
              stage.sx,
              stage.sy,
              stage.sw,
              stage.sh,
              0,
              0,
              stageW,
              stageH
            );
            this.terrainStageKey = this.terrainCacheKey;
            this.terrainStageRect = {
              sx: stage.sx,
              sy: stage.sy,
              sw: stage.sw,
              sh: stage.sh,
              preScale: stage.preScale
            };
          }
          ctx.drawImage(
            stageCanvas,
            0,
            0,
            stageW,
            stageH,
            originX + stage.sx * terrainScale,
            originY + stage.sy * terrainScale,
            stage.sw * terrainScale,
            stage.sh * terrainScale
          );
        } else {
          ctx.drawImage(
            this.terrainCacheCanvas,
            stage.sx,
            stage.sy,
            stage.sw,
            stage.sh,
            originX + stage.sx * terrainScale,
            originY + stage.sy * terrainScale,
            stage.sw * terrainScale,
            stage.sh * terrainScale
          );
        }
      }
    }

    // Animated rim waterfalls (collected during static terrain bake at terrainBakeTs coordinates)
    if (this.terrainWaterfalls.length > 0) {
      const wfShift = Math.floor((now / 95) % 12);
      ctx.save();
      ctx.scale(terrainScale, terrainScale);
      for (const wf of this.terrainWaterfalls) {
        const { tx, mapH, colH, tipH } = wf;
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(tx + 4, mapH, terrainBakeTs - 8, colH + tipH + 8);
        ctx.fillStyle = '#bae6fd';
        for (let wy = wfShift; wy < colH + tipH + 6; wy += 12) {
          ctx.fillRect(tx + 7, mapH + wy, 4, 5);
          ctx.fillRect(tx + terrainBakeTs - 12, mapH + ((wy + 6) % (colH + tipH + 6)), 3, 4);
        }
        ctx.fillStyle = 'rgba(224, 247, 254, 0.55)';
        ctx.beginPath();
        ctx.ellipse(tx + terrainBakeTs * 0.5, mapH + colH + tipH + 8, terrainBakeTs * 0.42, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 1C. Animated cliff-face waterfalls, floating shoreline lily pads, lava cracks & interior water fallback
    if (this.terrainAnimatedTiles.length > 0) {
      const tileAt = (gx: number, gy: number): TileType | null => {
        if (!this.map || gy < 0 || gy >= this.map.height || gx < 0 || gx >= this.map.width) return null;
        return this.map.tiles[gy][gx];
      };

      for (const entry of this.terrainAnimatedTiles) {
        const { x, y, tile } = entry;
        if (x < minTileX || x > maxTileX || y < minTileY || y > maxTileY) continue;
        if (tile === 'water' && !isCaldera) {
          if (this.map.isInterior) {
            const tileWaterFrame = (waterFrame + hash2d(x, y, 41)) % tileAtlas.waterFrames.length;
            ctx.drawImage(this.sharp(tileAtlas.waterFrames[tileWaterFrame]), x * ts, y * ts, ts + 0.75, ts + 0.75);
          }

          const nTile = tileAt(x, y - 1);
          const sTile = tileAt(x, y + 1);
          const wTile = tileAt(x - 1, y);
          const eTile = tileAt(x + 1, y);

          // Automatic animated cliff-face waterfall cascade whenever a cliff shelf sits immediately north of water!
          if (y > 0 && nTile === 'cliff') {
            const dx = Math.round(x * ts);
            const leftPad = wTile === 'water' ? 0.13 : 0.22;
            const rightPad = eTile === 'water' ? 0.13 : 0.22;
            const streamX = dx + Math.round(ts * leftPad);
            const streamW = Math.max(8, Math.round(ts * (1 - leftPad - rightPad)));
            const cliffTopY = Math.round((y - 1) * ts + ts * 0.24);
            const fallH = Math.round(ts * 1.02);
            const wfShift = Math.floor((now / 85 + x * 3) % 10);
            ctx.fillStyle = '#2473a8';
            ctx.fillRect(streamX, cliffTopY, streamW, fallH);
            ctx.fillStyle = '#4cb4e6';
            ctx.fillRect(streamX + 2, cliffTopY + 1, Math.max(4, streamW - 4), fallH - 2);
            ctx.fillStyle = '#e0f7ff';
            const streakW1 = Math.max(2, Math.round(streamW * 0.16));
            const streakW2 = Math.max(2, Math.round(streamW * 0.17));
            for (let sy = wfShift; sy < fallH - 4; sy += 10) {
              ctx.fillRect(streamX + Math.round(streamW * 0.18), cliffTopY + sy, streakW1, 5);
              ctx.fillRect(
                streamX + Math.round(streamW * 0.58),
                cliffTopY + ((sy + 5) % Math.max(6, fallH - 4)),
                streakW2,
                4
              );
            }
            const foamY = Math.round(y * ts + ts * 0.22);
            const foamPulse = Math.round(Math.sin(now / 190 + x * 1.7) * 2);
            ctx.fillStyle = 'rgba(148, 222, 242, 0.52)';
            ctx.fillRect(
              streamX - 2 - foamPulse,
              foamY + 2,
              streamW + 4 + foamPulse * 2,
              Math.max(3, Math.round(ts * 0.13))
            );
            ctx.fillStyle = 'rgba(224, 247, 255, 0.88)';
            ctx.fillRect(
              streamX - 1 - foamPulse,
              foamY,
              streamW + 2 + foamPulse * 2,
              Math.max(3, Math.round(ts * 0.11))
            );
            ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
            ctx.fillRect(
              streamX + Math.round(streamW * 0.16),
              foamY - 1,
              Math.round(streamW * 0.68),
              Math.max(2, Math.round(ts * 0.08))
            );
          } else if (
            !this.map.isInterior &&
            hash2d(x, y, 733) % 7 === 0 &&
            (wTile === 'grass' || eTile === 'grass' || nTile === 'grass' || sTile === 'grass')
          ) {
            const lilyPool = sceneryAtlas.propVariants.get('lily_pads');
            const lilyImg =
              lilyPool && lilyPool.length > 0
                ? lilyPool[hash2d(x, y, 743) % lilyPool.length]
                : sceneryAtlas.props.get('lily_pads');
            if (lilyImg) {
              const sharpLily = this.sharp(lilyImg);
              const bobY = Math.sin(now / 720 + x * 1.4 + y * 2.1) * 1.1;
              const flipLily = (hash2d(x, y, 751) & 1) === 1;
              if (flipLily) {
                ctx.save();
                ctx.translate((x + 1) * ts, y * ts + bobY);
                ctx.scale(-1, 1);
                ctx.drawImage(sharpLily, 0, 0, ts, ts);
                ctx.restore();
              } else {
                ctx.drawImage(sharpLily, x * ts, y * ts + bobY, ts, ts);
              }
            }
          }
        } else if (tile === 'lava_crack') {
          const dx = x * ts;
          const dy = y * ts;
          const pulse = 0.45 + 0.55 * Math.sin(now / 430 + x * 1.3 + y * 0.85);
          ctx.fillStyle = '#fb923c';
          ctx.globalAlpha = 0.22 + pulse * 0.34;
          ctx.fillRect(dx + Math.round(ts * 0.22), dy + Math.round(ts * 0.36), Math.round(ts * 0.54), 3);
          ctx.fillRect(dx + Math.round(ts * 0.44), dy + Math.round(ts * 0.2), 3, Math.round(ts * 0.58));
          ctx.fillStyle = '#fef08a';
          ctx.globalAlpha = 0.18 + pulse * 0.42;
          ctx.fillRect(dx + Math.round(ts * 0.34), dy + Math.round(ts * 0.42), Math.round(ts * 0.3), 2);
          ctx.globalAlpha = 1;
        }
      }
    }

    // 1B. Living Bustling Water Fish Schools — actual species from every fishing spot swimming across ponds & lakes!
    if (!this.waterFishEco || this.waterFishEco.zoneId !== this.map.id) {
      this.waterFishEco = buildZoneWaterFishEcosystem(this.map);
      this.lastFishEcoStepMs = now;
    }
    if (this.waterFishEco.fish.length > 0) {
      const ecoDt = this.lastFishEcoStepMs > 0 ? Math.min(0.05, Math.max(0.004, (now - this.lastFishEcoStepMs) / 1000)) : 0.016;
      this.lastFishEcoStepMs = now;
      let disturbance: WaterFishDisturbance | null = null;
      const fv = this.selfFishingVisual;
      if (fv && typeof fv.targetX === 'number' && typeof fv.targetY === 'number') {
        if (fv.phase === 'cast_fwd' || fv.phase === 'bite' || fv.phase === 'reeling') {
          disturbance = { x: fv.targetX + 0.5, y: fv.targetY + 0.5, mode: 'scatter' };
        } else if (fv.phase === 'wait') {
          disturbance = { x: fv.targetX + 0.5, y: fv.targetY + 0.5, mode: 'attract' };
        }
      }
      stepWaterFishEcosystem(this.waterFishEco, this.map, ecoDt, now, disturbance);
      drawWaterFishEcosystem(
        ctx,
        this.waterFishEco,
        this.map,
        ts,
        now,
        this.camX - viewW / 2,
        this.camX + viewW / 2,
        this.camY - viewH / 2,
        this.camY + viewH / 2
      );
    }

    // 2. Animated Torch / Crystal Light Pools (frustum-culled cached glow sprites — zero per-frame gradient allocations!)
    const dayNightNightWeight = this.getOutdoorNightWeight();
    const groundProps = this.getMapProps();
    if (groundProps) {
      const viewMinX = this.camX - viewW / 2;
      const viewMaxX = this.camX + viewW / 2;
      const viewMinY = this.camY - viewH / 2;
      const viewMaxY = this.camY + viewH / 2;
      const brazierGlow = this.getGlowSprite(this.map.isInterior ? 'brazier_in' : 'brazier_out', [
        [0, this.map.isInterior ? 'rgba(255, 212, 118, 0.44)' : 'rgba(255, 204, 102, 0.30)'],
        [0.48, 'rgba(238, 134, 40, 0.14)'],
        [1, 'rgba(238, 134, 40, 0)']
      ]);
      const crystalGlow = this.getGlowSprite('crystal', [
        [0, 'rgba(125, 211, 252, 0.32)'],
        [0.5, 'rgba(139, 92, 246, 0.14)'],
        [1, 'rgba(139, 92, 246, 0)']
      ]);
      const lampGroundGlow = this.getGlowSprite('street_lamp_ground', [
        [0, 'rgba(255, 218, 134, 0.32)'],
        [0.48, 'rgba(242, 158, 58, 0.13)'],
        [1, 'rgba(242, 158, 58, 0)']
      ]);
      const nightRadiusBoost = 1 + dayNightNightWeight * 0.38;
      const lampGroundAlpha = this.map.isInterior
        ? 0.88
        : Math.min(1, 0.24 + Math.max(0, dayNightNightWeight - 0.06) * 0.82);
      const fireDayAlpha = this.map.isInterior ? 1 : 0.62 + dayNightNightWeight * 0.38;
      for (const prop of groundProps) {
        if (prop.groundLayer) continue;
        if (prop.kind === 'brazier') {
          const cx = (prop.x + 0.5) * ts;
          const cy = (prop.y + 0.72) * ts;
          const flicker = 0.92 + 0.08 * Math.sin(now / 110 + prop.x * 3);
          const radius = ts * (this.map.isInterior ? 1.48 : 1.04) * flicker * nightRadiusBoost;
          if (cx + radius < viewMinX || cx - radius > viewMaxX || cy + radius < viewMinY || cy - radius > viewMaxY) {
            continue;
          }
          ctx.globalAlpha = fireDayAlpha;
          ctx.drawImage(brazierGlow, cx - radius, cy - radius, radius * 2, radius * 2);
        } else if (prop.kind === 'street_lamp' && lampGroundAlpha > 0.02) {
          const cx = (prop.x + 0.5) * ts;
          const cy = (prop.y + 0.84) * ts;
          const flicker = 0.96 + 0.04 * Math.sin(now / 240 + prop.x * 2.3 + prop.y);
          const dayRadScale = this.map.isInterior ? 1.15 : 0.76 + dayNightNightWeight * 0.42;
          const radius = ts * dayRadScale * flicker * nightRadiusBoost;
          if (cx + radius < viewMinX || cx - radius > viewMaxX || cy + radius < viewMinY || cy - radius > viewMaxY) {
            continue;
          }
          ctx.globalAlpha = lampGroundAlpha;
          ctx.drawImage(lampGroundGlow, cx - radius, cy - radius, radius * 2, radius * 2);
        } else if (prop.kind === 'arcane_crystal') {
          const cx = (prop.x + 0.5) * ts;
          const cy = (prop.y + 0.6) * ts;
          const pulse = 0.9 + 0.1 * Math.sin(now / 260 + prop.x * 2);
          const radius = ts * (this.map.isInterior ? 1.55 : 1.08) * pulse * nightRadiusBoost;
          if (cx + radius < viewMinX || cx - radius > viewMaxX || cy + radius < viewMinY || cy - radius > viewMaxY) {
            continue;
          }
          ctx.globalAlpha = fireDayAlpha;
          ctx.drawImage(crystalGlow, cx - radius, cy - radius, radius * 2, radius * 2);
        }
      }
      ctx.globalAlpha = 1;
    }

    // Moored Mainland Caravel Hull, Mooring Lines & Gangplank (floating in open harbor water north of each wooden pier!)
    const boatBobPx = Math.sin(now / 680) * 1.4;
    if (this.map.id === 'tutorial_harbor') {
      ctx.drawImage(
        this.sharp(sceneryAtlas.boatHull),
        27.6 * ts,
        10.75 * ts + boatBobPx,
        5.4 * ts,
        3.4875 * ts
      );
    } else if (this.map.id === 'mirrorlake') {
      ctx.drawImage(
        this.sharp(sceneryAtlas.boatHullWest),
        22.0 * ts,
        14.75 * ts + boatBobPx,
        5.4 * ts,
        3.4875 * ts
      );
    }

    if (this.tapMarker && now < this.tapMarker.expiresAt) {
      const t = 1 - (this.tapMarker.expiresAt - now) / 550;
      const cx = (this.tapMarker.x + 0.5) * ts;
      const cy = (this.tapMarker.y + 0.5) * ts;
      ctx.strokeStyle = `rgba(229, 190, 106, ${1 - t})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, ts * 0.16 + t * ts * 0.38, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Seamless Rectangular Path Transition Zones, Moored Boat Deck & Enterable Building Doorways
    const portalVisMinX = this.camX - viewW / 2 - ts * 2;
    const portalVisMaxX = this.camX + viewW / 2 + ts * 2;
    const portalVisMinY = this.camY - viewH / 2 - ts * 2;
    const portalVisMaxY = this.camY + viewH / 2 + ts * 2;
    for (const portal of this.snapshot.portals) {
      const r = getPortalRect(portal);
      const rx = r.minX * ts;
      const ry = r.minY * ts;
      const rw = (r.maxX - r.minX) * ts;
      const rh = (r.maxY - r.minY) * ts;
      if (rx + rw < portalVisMinX || rx > portalVisMaxX || ry + rh < portalVisMinY || ry > portalVisMaxY) {
        continue;
      }
      const dist = distanceToPortal(selfPos.x, selfPos.y, portal);
      const pulse = 0.8 + 0.2 * Math.sin(now / 280 + portal.x * 0.7);

      if (portal.style === 'boat') {
        const readyToSail = !this.self?.tutorial || this.self.tutorial.step === 'depart' || this.self.tutorial.completed;
        if (readyToSail) {
          ctx.save();
          const deckGlow = this.getGlowSprite('boat_deck_glow', [
            [0, 'rgba(254, 240, 138, 0.36)'],
            [0.65, 'rgba(251, 191, 36, 0.14)'],
            [1, 'rgba(251, 191, 36, 0)']
          ]);
          const glowR = Math.max(rw, rh) * 0.72;
          const gcx = rx + rw * 0.45;
          const gcy = ry + rh * 0.5 + boatBobPx;
          ctx.globalAlpha = pulse;
          ctx.drawImage(deckGlow, gcx - glowR, gcy - glowR, glowR * 2, glowR * 2);
          ctx.globalAlpha = 1;
          for (let i = 0; i < 6; i++) {
            const ph = (now * 0.00075 + i * 0.17) % 1;
            const mx = rx + rw * (0.14 + i * 0.14) + Math.sin(now * 0.003 + i * 2) * 3;
            const my = ry + rh * 0.8 - ph * ts * 0.75 + boatBobPx;
            ctx.fillStyle = `rgba(254, 249, 195, ${(Math.sin(ph * Math.PI) * 0.88).toFixed(3)})`;
            ctx.fillRect(Math.round(mx), Math.round(my), 2.5, 2.5);
          }
          ctx.restore();
        }
        continue;
      }

      if (portal.style === 'door') {
        const isInteriorExit = Boolean(this.map.isInterior);
        const revealDist = isInteriorExit ? 20 : 8.5;
        if (dist > revealDist) continue;
        const prox = isInteriorExit
          ? Math.max(0.55, Math.min(1, 1 - (dist - 1.5) / 10))
          : Math.max(0.28, Math.min(1, 1 - (dist - 0.8) / 7.5));

        ctx.save();
        if (isInteriorExit) {
          // Woven crimson-and-gold welcome mat + warm daylight spilling through the open doorway!
          const matPadX = Math.max(2, Math.round(ts * 0.08));
          ctx.fillStyle = '#5c1d18';
          ctx.fillRect(Math.round(rx + matPadX), Math.round(ry + 2), Math.round(rw - matPadX * 2), Math.round(rh - 4));
          ctx.strokeStyle = '#d9a441';
          ctx.lineWidth = 1.6;
          ctx.strokeRect(
            Math.round(rx + matPadX + 2),
            Math.round(ry + 4),
            Math.round(rw - matPadX * 2 - 4),
            Math.round(rh - 8)
          );
          const sunGrad = ctx.createLinearGradient(rx, ry + rh, rx, ry - ts * 0.65);
          sunGrad.addColorStop(0, `rgba(255, 244, 196, ${(0.42 * prox * pulse).toFixed(3)})`);
          sunGrad.addColorStop(0.55, `rgba(251, 191, 36, ${(0.18 * prox * pulse).toFixed(3)})`);
          sunGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
          ctx.fillStyle = sunGrad;
          ctx.fillRect(rx - 2, ry - ts * 0.65, rw + 4, rh + ts * 0.65);
        } else {
          // Outdoor building entrance: warm inviting golden threshold spill & subtle stepping glow
          const doorGrad = ctx.createLinearGradient(rx, ry, rx, ry + rh);
          doorGrad.addColorStop(0, `rgba(255, 224, 130, ${(0.48 * prox * pulse).toFixed(3)})`);
          doorGrad.addColorStop(0.6, `rgba(245, 158, 11, ${(0.22 * prox * pulse).toFixed(3)})`);
          doorGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
          ctx.fillStyle = doorGrad;
          ctx.fillRect(rx, ry, rw, rh);

          // Crisp golden threshold underline right against the door sill
          ctx.fillStyle = `rgba(254, 240, 138, ${(0.72 * prox * pulse).toFixed(3)})`;
          ctx.fillRect(Math.round(rx + 4), Math.round(ry + 1), Math.round(rw - 8), 2);
        }

        // Gentle floating golden hearth motes over doorway thresholds
        ctx.fillStyle = '#fef3c7';
        for (let i = 0; i < 4; i++) {
          const ph = (now * 0.0007 + i * 0.25 + portal.x * 0.13) % 1;
          const mx = rx + rw * (0.2 + i * 0.2) + Math.sin(now * 0.003 + i * 2) * 3;
          const my = isInteriorExit ? ry + rh * (1 - ph * 0.85) : ry + rh * 0.7 - ph * ts * 0.45;
          ctx.globalAlpha = Math.sin(ph * Math.PI) * prox * 0.8;
          ctx.fillRect(Math.round(mx), Math.round(my), 2, 2);
        }
        ctx.restore();
        continue;
      }

      if (portal.style === 'lair') {
        const isLairExit = Boolean(this.map.isInterior);
        ctx.save();
        if (isLairExit) {
          // Daylight spilling into the mouth of a micro-lair cavern / cellar / hut so exit is unmistakable!
          const prox = Math.max(0.55, Math.min(1, 1 - (dist - 1.5) / 11));
          const sunGrad = ctx.createLinearGradient(rx, ry + rh, rx, ry - ts * 0.9);
          sunGrad.addColorStop(0, `rgba(224, 242, 254, ${(0.44 * prox * pulse).toFixed(3)})`);
          sunGrad.addColorStop(0.5, `rgba(186, 230, 253, ${(0.2 * prox * pulse).toFixed(3)})`);
          sunGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
          ctx.fillStyle = sunGrad;
          ctx.fillRect(rx - 3, ry - ts * 0.9, rw + 6, rh + ts * 0.9);
          ctx.fillStyle = '#f0f9ff';
          for (let i = 0; i < 4; i++) {
            const ph = (now * 0.00065 + i * 0.25 + portal.x * 0.11) % 1;
            const mx = rx + rw * (0.18 + i * 0.21) + Math.sin(now * 0.0028 + i * 2) * 3;
            const my = ry + rh * (1 - ph * 0.9);
            ctx.globalAlpha = Math.sin(ph * Math.PI) * prox * 0.82;
            ctx.fillRect(Math.round(mx), Math.round(my), 2, 2);
          }
        } else {
          // Subtle grounded stepping threshold & thematic entrance glow beneath the miniature lair structure
          const tid = portal.targetZoneId;
          const glowRgb =
            tid === 'lair_slime_crack'
              ? '74, 222, 128'
              : tid === 'lair_blight_burrow'
                ? '192, 132, 252'
                : tid === 'lair_spider_hollow'
                  ? '148, 163, 184'
                  : '251, 191, 36';
          const cx = rx + rw * 0.5;
          const cy = ry + rh * 0.72;
          const rad = Math.max(rw * 0.62, ts * 0.8);
          const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
          g.addColorStop(0, `rgba(${glowRgb}, ${(0.28 * pulse).toFixed(3)})`);
          g.addColorStop(0.65, `rgba(${glowRgb}, ${(0.1 * pulse).toFixed(3)})`);
          g.addColorStop(1, `rgba(${glowRgb}, 0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rad, rad * 0.56, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        continue;
      }

      const isQuestLocked =
        Boolean(portal.requiredQuestUnlock) && !hasQuestUnlock(this.self, portal.requiredQuestUnlock!);
      const isLocked = isQuestLocked || Boolean(portal.locked);

      if (portal.style === 'orb') {
        const cx = rx + rw * 0.5;
        const cy = ry + rh * 0.55;
        ctx.save();
        // Ornate brass clockwork floor dais beneath the Ascension Portal
        ctx.fillStyle = isLocked ? 'rgba(54, 24, 24, 0.78)' : 'rgba(20, 38, 62, 0.75)';
        ctx.beginPath();
        ctx.ellipse(cx, cy, rw * 0.48, rh * 0.46, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isLocked ? '#9a3412' : '#f59e0b';
        ctx.lineWidth = 2.4;
        ctx.stroke();

        if (isLocked) {
          // Sealed crimson-brass clockwork ward bars & pulsing lock sigil
          const sealPulse = 0.55 + 0.35 * Math.sin(now / 360);
          ctx.strokeStyle = `rgba(248, 113, 113, ${sealPulse.toFixed(3)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rw * 0.36, rh * 0.34, 0, 0, Math.PI * 2);
          ctx.stroke();
          // Crossed barrier bars
          ctx.strokeStyle = `rgba(251, 146, 60, ${(0.72 * sealPulse).toFixed(3)})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(cx - rw * 0.3, cy - rh * 0.16);
          ctx.lineTo(cx + rw * 0.3, cy + rh * 0.16);
          ctx.moveTo(cx + rw * 0.3, cy - rh * 0.16);
          ctx.lineTo(cx - rw * 0.3, cy + rh * 0.16);
          ctx.stroke();
        } else {
          // Unsealed radiant golden-azure Ascension Vortex!
          const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, rw * 0.52);
          grad.addColorStop(0, `rgba(254, 249, 195, ${(0.95 * pulse).toFixed(3)})`);
          grad.addColorStop(0.42, `rgba(56, 189, 248, ${(0.62 * pulse).toFixed(3)})`);
          grad.addColorStop(0.78, `rgba(250, 204, 21, ${(0.34 * pulse).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(250, 204, 21, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rw * 0.52, rh * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();

          // Rotating golden starlight ring
          const spin = now * 0.0024;
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rw * 0.38, rh * 0.34, 0, spin, spin + Math.PI * 1.35);
          ctx.stroke();

          // Rising golden-cyan ascension motes
          for (let i = 0; i < 6; i++) {
            const ph = (now * 0.00095 + i / 6) % 1;
            const ang = spin + i * ((Math.PI * 2) / 6);
            const mx = cx + Math.cos(ang) * rw * 0.28 * (1 - ph * 0.35);
            const my = cy + Math.sin(ang) * rh * 0.22 - ph * ts * 0.95;
            ctx.fillStyle = i % 2 === 0
              ? `rgba(254, 240, 138, ${(Math.sin(ph * Math.PI) * 0.95).toFixed(3)})`
              : `rgba(186, 230, 253, ${(Math.sin(ph * Math.PI) * 0.92).toFixed(3)})`;
            ctx.fillRect(Math.round(mx - 1.5), Math.round(my - 1.5), 3, 3);
          }
        }
        ctx.restore();
        continue;
      }

      const revealDist = isLocked ? 5.2 : 4.8;
      if (dist > revealDist) continue;

      const prox = Math.max(0, Math.min(1, 1 - (dist - 0.6) / Math.max(0.5, revealDist - 0.6)));
      const edge = portal.edge ?? 'west';

      ctx.save();
      // Directional translucent shimmer gradient brightening toward the open exit edge
      const gx0 = edge === 'west' ? rx : edge === 'east' ? rx + rw : rx + rw * 0.5;
      const gy0 = edge === 'north' ? ry : edge === 'south' ? ry + rh : ry + rh * 0.5;
      const gx1 = edge === 'west' ? rx + rw : edge === 'east' ? rx : rx + rw * 0.5;
      const gy1 = edge === 'north' ? ry + rh : edge === 'south' ? ry : ry + rh * 0.5;
      const grad = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
      if (isLocked) {
        grad.addColorStop(0, `rgba(245, 158, 11, ${(0.34 * prox * pulse).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(217, 119, 6, ${(0.16 * prox * pulse).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(217, 119, 6, 0)');
      } else {
        grad.addColorStop(0, `rgba(255, 246, 198, ${(0.36 * prox * pulse).toFixed(3)})`);
        grad.addColorStop(0.48, `rgba(176, 232, 255, ${(0.18 * prox * pulse).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(176, 232, 255, 0)');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(rx, ry, rw, rh);

      // Soft glowing inner rim along the open transition edge
      ctx.strokeStyle = isLocked
        ? `rgba(251, 191, 36, ${(0.55 * prox * pulse).toFixed(3)})`
        : `rgba(255, 245, 200, ${(0.48 * prox * pulse).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (edge === 'west') {
        ctx.moveTo(rx + 1.5, ry + 3);
        ctx.lineTo(rx + 1.5, ry + rh - 3);
      } else if (edge === 'east') {
        ctx.moveTo(rx + rw - 1.5, ry + 3);
        ctx.lineTo(rx + rw - 1.5, ry + rh - 3);
      } else if (edge === 'north') {
        ctx.moveTo(rx + 3, ry + 1.5);
        ctx.lineTo(rx + rw - 3, ry + 1.5);
      } else {
        ctx.moveTo(rx + 3, ry + rh - 1.5);
        ctx.lineTo(rx + rw - 3, ry + rh - 1.5);
      }
      ctx.stroke();

      // Gentle drifting shimmer motes across the rectangular road mouth
      const moteCount = 6;
      for (let i = 0; i < moteCount; i++) {
        const phase = ((now * 0.00055 + i * 0.23 + hash2d(i, Math.floor(portal.x + portal.y), 37) * 0.01) % 1);
        const lateral = ((i + 0.5) / moteCount) + Math.sin(now * 0.002 + i * 2.1) * 0.06;
        let mx: number;
        let my: number;
        if (edge === 'west') {
          mx = rx + rw * (1 - phase);
          my = ry + rh * Math.max(0.08, Math.min(0.92, lateral));
        } else if (edge === 'east') {
          mx = rx + rw * phase;
          my = ry + rh * Math.max(0.08, Math.min(0.92, lateral));
        } else if (edge === 'north') {
          mx = rx + rw * Math.max(0.08, Math.min(0.92, lateral));
          my = ry + rh * (1 - phase);
        } else {
          mx = rx + rw * Math.max(0.08, Math.min(0.92, lateral));
          my = ry + rh * phase;
        }
        const mAlpha = Math.sin(phase * Math.PI) * prox * 0.85;
        ctx.fillStyle = isLocked
          ? `rgba(253, 224, 71, ${mAlpha.toFixed(3)})`
          : `rgba(255, 252, 226, ${mAlpha.toFixed(3)})`;
        ctx.fillRect(Math.round(mx - 1.5), Math.round(my - 1.5), 3, 3);
      }

      // Subtle directional shimmer chevrons gliding toward the exit edge
      if (!isLocked && prox > 0.15) {
        const slide = ((now * 0.0014) % 1);
        const cAlpha = Math.sin(slide * Math.PI) * prox * 0.62;
        ctx.strokeStyle = `rgba(255, 248, 210, ${cAlpha.toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const cx = rx + rw * 0.5;
        const cy = ry + rh * 0.5;
        const chevSize = Math.max(4, Math.min(ts * 0.14, (edge === 'west' || edge === 'east' ? rw : rh) * 0.18));
        const maxSpan = edge === 'west' || edge === 'east' ? rw : rh;
        const shift = (slide - 0.5) * Math.min(ts * 0.44, maxSpan * 0.44);
        ctx.beginPath();
        if (edge === 'west') {
          const x = cx - shift;
          ctx.moveTo(x + chevSize, cy - chevSize);
          ctx.lineTo(x, cy);
          ctx.lineTo(x + chevSize, cy + chevSize);
        } else if (edge === 'east') {
          const x = cx + shift;
          ctx.moveTo(x - chevSize, cy - chevSize);
          ctx.lineTo(x, cy);
          ctx.lineTo(x - chevSize, cy + chevSize);
        } else if (edge === 'north') {
          const y = cy - shift;
          ctx.moveTo(cx - chevSize, y + chevSize);
          ctx.lineTo(cx, y);
          ctx.lineTo(cx + chevSize, y + chevSize);
        } else {
          const y = cy + shift;
          ctx.moveTo(cx - chevSize, y - chevSize);
          ctx.lineTo(cx, y);
          ctx.lineTo(cx + chevSize, y - chevSize);
        }
        ctx.stroke();
      }

      // Locked quest crossings show a pixel lock badge only when standing nearby
      if (isLocked && prox > 0.2) {
        ctx.globalAlpha = Math.min(1, prox * 1.1);
        this.drawWorldLabel(
          ctx,
          'Sealed Path',
          rx + rw * 0.5,
          ry + rh * 0.5,
          '#ffcf86',
          getPixelIconCanvas('lock')
        );
      }
      ctx.restore();
    }

    // Universal World Navigation & Starfall Archipelago Ground Rings + Hero Directional Guide Trail
    // (Overhead bobbing arrows & action tags render in drawWorldGuidanceForeground ABOVE canopies & roofs!)
    {
      const activeBeacon = this.getActiveNavigationBeacon();
      if (activeBeacon && this.self) {
        const doingSkill = this.isActivelyDoingBeaconSkill(activeBeacon);
        const pulse = 0.5 + 0.5 * Math.sin(now / 260);
        ctx.save();

        // Subtle secondary pulsing ground rings on alternate standing tutorial gather nodes
        if (!doingSkill && activeBeacon.secondaryTargets && activeBeacon.secondaryTargets.length > 0) {
          for (const sec of activeBeacon.secondaryTargets) {
            const sx = (sec.x + 0.5) * ts;
            const sy = (sec.y + 0.55) * ts;
            const sr = ts * (0.42 + pulse * 0.1);
            ctx.strokeStyle = activeBeacon.color;
            ctx.globalAlpha = 0.28 + pulse * 0.22;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.ellipse(sx, sy + ts * 0.18, sr, sr * 0.52, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // Primary pulsing ground target ring
        const bx = (activeBeacon.x + 0.5) * ts;
        const by = (activeBeacon.y + 0.55) * ts;
        const ringR = ts * (0.5 + pulse * 0.16);
        ctx.strokeStyle = activeBeacon.color;
        ctx.globalAlpha = doingSkill ? 0.22 : 0.48 + pulse * 0.4;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(bx, by + ts * 0.18, ringR, ringR * 0.52, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Starfall Tutorial Island: orbiting directional pointer at hero's feet + marching breadcrumb chevrons
        // leading visibly toward Fishing Spots, Oak Trees, Cooking Stations, Copper Veins, Forge & NPCs!
        if (isTutorialZoneId(this.map.id) && !doingSkill) {
          const hx = (selfPos.x + 0.5) * ts;
          const hy = (selfPos.y + 0.62) * ts;
          const dx = bx - hx;
          const dy = by - hy;
          const distPx = Math.hypot(dx, dy);
          const distTiles = distPx / ts;
          if (distTiles > 2.1) {
            const angle = Math.atan2(dy, dx);
            const ux = Math.cos(angle);
            const uy = Math.sin(angle);

            // 1. Orbiting directional chevron right beside your hero's feet
            const footDist = ts * (1.02 + pulse * 0.12);
            const fx = hx + ux * footDist;
            const fy = hy + uy * footDist;
            ctx.save();
            ctx.translate(fx, fy);
            ctx.rotate(angle);
            ctx.globalAlpha = 0.88;
            ctx.fillStyle = activeBeacon.color;
            ctx.strokeStyle = 'rgba(14, 10, 6, 0.9)';
            ctx.lineWidth = 1.8;
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(8, 0);
            ctx.lineTo(-4.5, -5.8);
            ctx.lineTo(-1.8, 0);
            ctx.lineTo(-4.5, 5.8);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();

            // 2. Animated marching ground breadcrumb chevrons (› › ›) sweeping out toward the objective
            const maxTrailTiles = Math.min(distTiles - 1.15, 6.8);
            const stepTiles = 1.55;
            const trailPhase = (now / 420) % 1;
            let idx = 0;
            for (let t = 2.0 + trailPhase * stepTiles; t < maxTrailTiles; t += stepTiles) {
              const cx = hx + ux * (t * ts);
              const cy = hy + uy * (t * ts);
              const fade = Math.max(0.18, 1 - t / Math.max(2.5, maxTrailTiles + 0.8));
              const wave = 0.55 + 0.45 * Math.sin(now / 180 - idx * 1.1);
              ctx.save();
              ctx.translate(cx, cy);
              ctx.rotate(angle);
              ctx.globalAlpha = fade * wave * 0.78;
              ctx.strokeStyle = 'rgba(14, 10, 6, 0.8)';
              ctx.lineWidth = 4.2;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.beginPath();
              ctx.moveTo(-4, -5);
              ctx.lineTo(3.5, 0);
              ctx.lineTo(-4, 5);
              ctx.stroke();

              ctx.strokeStyle = activeBeacon.color;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.moveTo(-4, -5);
              ctx.lineTo(3.5, 0);
              ctx.lineTo(-4, 5);
              ctx.stroke();
              ctx.restore();
              idx++;
            }
          }
        }
        ctx.restore();
      }
    }

    // Monster Telegraphed AoE Slam zones & Directional Charge Lanes (Wild Boar, Ashen Golem, Bosses)
    const groundServerNow = this.snapshot.serverTime + Math.min(80, Math.max(0, now - this.snapshotReceivedAt));
    for (const mon of this.snapshot.monsters) {
      if (mon.telegraph) {
        const tg = mon.telegraph;
        const cx = (tg.x + 0.5) * ts;
        const cy = (tg.y + 0.5) * ts;
        const radiusPx = (tg.radius + 0.5) * ts;
        const progress = Math.min(
          1,
          Math.max(0, (groundServerNow - tg.startedAt) / Math.max(1, tg.triggersAt - tg.startedAt))
        );
        const shape = tg.shape ?? 'circle';
        const baseColor = this.colorblindMode ? '#e69f00' : (tg.color ?? '#ef4444');
        const remainingMs = Math.max(0, tg.triggersAt - groundServerNow);
        const flashBoost = remainingMs < 260 ? 0.22 * (1 + Math.sin(now / 35)) : 0;

        ctx.save();
        if (shape === 'ring') {
          const innerPx = Math.max(8, ((tg.innerRadius ?? tg.radius * 0.45) - 0.1) * ts);
          const chargeOuter = innerPx + (radiusPx - innerPx) * progress;

          // Outer danger band (evenodd hollow center shows the safe inner pocket!)
          ctx.fillStyle = `${baseColor}38`;
          ctx.beginPath();
          ctx.arc(cx, cy, radiusPx, 0, Math.PI * 2);
          ctx.arc(cx, cy, innerPx, 0, Math.PI * 2, true);
          ctx.fill('evenodd');

          // Expanding charge fill inside the danger ring
          ctx.fillStyle = remainingMs < 260 ? `rgba(255, 250, 220, ${0.42 + flashBoost})` : `${baseColor}66`;
          ctx.beginPath();
          ctx.arc(cx, cy, chargeOuter, 0, Math.PI * 2);
          ctx.arc(cx, cy, innerPx, 0, Math.PI * 2, true);
          ctx.fill('evenodd');

          // Crisp safe-center green-cyan inner ring & outer danger edge
          ctx.strokeStyle = '#6ee7b7';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.arc(cx, cy, innerPx, 0, Math.PI * 2);
          ctx.stroke();

          ctx.setLineDash([]);
          ctx.strokeStyle = remainingMs < 260 ? '#fffbeb' : baseColor;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(cx, cy, radiusPx, 0, Math.PI * 2);
          ctx.stroke();
        } else if (shape === 'cone') {
          const ang = tg.angle ?? 0;
          const halfAng = tg.coneHalfAngle ?? Math.PI / 4;
          const startA = ang - halfAng;
          const endA = ang + halfAng;

          ctx.fillStyle = `${baseColor}36`;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, radiusPx, startA, endA);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = remainingMs < 260 ? `rgba(255, 248, 210, ${0.42 + flashBoost})` : `${baseColor}68`;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, radiusPx * progress, startA, endA);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = remainingMs < 260 ? '#fffbeb' : baseColor;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, radiusPx, startA, endA);
          ctx.closePath();
          ctx.stroke();
        } else if (shape === 'cross') {
          const rot = tg.angle ?? 0;
          const armPx = radiusPx;
          const halfW = ((tg.lineHalfWidth ?? 0.8) + 0.15) * ts;
          ctx.translate(cx, cy);
          ctx.rotate(rot);

          ctx.fillStyle = `${baseColor}36`;
          ctx.fillRect(-armPx, -halfW, armPx * 2, halfW * 2);
          ctx.fillRect(-halfW, -armPx, halfW * 2, armPx * 2);

          const chargeW = halfW * (0.25 + 0.75 * progress);
          ctx.fillStyle = remainingMs < 260 ? `rgba(255, 248, 220, ${0.44 + flashBoost})` : `${baseColor}68`;
          ctx.fillRect(-armPx * progress, -chargeW, armPx * 2 * progress, chargeW * 2);
          ctx.fillRect(-chargeW, -armPx * progress, chargeW * 2, armPx * 2 * progress);

          ctx.strokeStyle = remainingMs < 260 ? '#fffbeb' : baseColor;
          ctx.lineWidth = 2.2;
          ctx.strokeRect(-armPx, -halfW, armPx * 2, halfW * 2);
          ctx.strokeRect(-halfW, -armPx, halfW * 2, armPx * 2);
        } else {
          ctx.fillStyle = `${baseColor}38`;
          ctx.beginPath();
          ctx.arc(cx, cy, radiusPx, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = remainingMs < 260 ? `rgba(255, 244, 210, ${0.44 + flashBoost})` : `${baseColor}64`;
          ctx.beginPath();
          ctx.arc(cx, cy, radiusPx * progress, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = remainingMs < 260 ? '#fffbeb' : baseColor;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(cx, cy, radiusPx, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();

        if (tg.interruptible) {
          const intPulse = 0.55 + 0.45 * Math.sin(now / 110);
          const monVp = this.smoothPos.get(mon.id) ?? { x: mon.x, y: mon.y };
          const monCx = (monVp.x + 0.5) * ts;
          const monCy = (monVp.y + 0.5) * ts;
          ctx.save();
          ctx.strokeStyle = `rgba(56, 189, 248, ${(0.72 + intPulse * 0.28).toFixed(2)})`;
          ctx.lineWidth = 3;
          ctx.setLineDash([7, 5]);
          ctx.lineDashOffset = -(now / 18) % 24;
          if (shape === 'circle' || shape === 'ring') {
            ctx.beginPath();
            ctx.arc(cx, cy, radiusPx + 4.5, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.arc(monCx, monCy, ts * (0.68 + intPulse * 0.08), 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }

        if (tg.label) {
          const labelY = shape === 'ring' ? cy - (tg.innerRadius ?? 1.5) * ts * 0.45 : cy - radiusPx * 0.55;
          const baseHint = shape === 'ring' ? `${tg.label} (Safe Center!)` : tg.label;
          const hint = tg.interruptible ? `⚡ INTERRUPT! ${baseHint}` : baseHint;
          this.drawWorldLabel(
            ctx,
            hint,
            cx,
            labelY,
            remainingMs < 260 ? '#ffffff' : tg.interruptible ? '#7dd3fc' : '#ffd08a',
            getPixelIconCanvas('warning')
          );
        }
      }

      if (
        (mon.chargeState === 'windup' || mon.chargeState === 'charging') &&
        mon.chargeStartX !== undefined &&
        mon.chargeStartY !== undefined &&
        mon.chargeEndX !== undefined &&
        mon.chargeEndY !== undefined
      ) {
        const sx = (mon.chargeStartX + 0.5) * ts;
        const sy = (mon.chargeStartY + 0.5) * ts;
        const ex = (mon.chargeEndX + 0.5) * ts;
        const ey = (mon.chargeEndY + 0.5) * ts;
        const laneLen = Math.hypot(ex - sx, ey - sy);
        if (laneLen > 6) {
          const ang = Math.atan2(ey - sy, ex - sx);
          const halfW = ts * 0.44;
          const isWindup = mon.chargeState === 'windup';
          const windupStart = mon.chargeStartedAt ?? groundServerNow;
          const windupEnd = mon.chargeWindupUntil ?? groundServerNow + 1;
          const progress = isWindup
            ? Math.min(1, Math.max(0, (groundServerNow - windupStart) / Math.max(1, windupEnd - windupStart)))
            : 1;

          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(ang);

          const isSlimePounce = mon.sprite === 'slime';
          // Corridor danger footprint
          ctx.fillStyle = isSlimePounce
            ? isWindup
              ? 'rgba(74, 222, 128, 0.22)'
              : 'rgba(134, 239, 172, 0.16)'
            : isWindup
              ? 'rgba(220, 56, 38, 0.22)'
              : 'rgba(255, 126, 52, 0.16)';
          ctx.beginPath();
          ctx.roundRect(0, -halfW, laneLen, halfW * 2, halfW * 0.35);
          ctx.fill();

          // Sweeping fill bar during charge windup so player can time their dodge or Block Parry!
          if (isWindup) {
            const fillGrad = ctx.createLinearGradient(0, 0, Math.max(8, laneLen * progress), 0);
            if (isSlimePounce) {
              fillGrad.addColorStop(0, 'rgba(74, 222, 128, 0.44)');
              fillGrad.addColorStop(1, 'rgba(250, 204, 21, 0.62)');
            } else {
              fillGrad.addColorStop(0, 'rgba(255, 92, 48, 0.48)');
              fillGrad.addColorStop(1, 'rgba(255, 194, 72, 0.56)');
            }
            ctx.fillStyle = fillGrad;
            ctx.beginPath();
            ctx.roundRect(0, -halfW + 2, Math.max(4, laneLen * progress), (halfW - 2) * 2, halfW * 0.28);
            ctx.fill();
          }

          // Pulsing directional guide chevrons down the charge corridor
          const chevCount = Math.max(2, Math.floor(laneLen / (ts * 0.85)));
          const chevPhase = ((now / 190) % 1) * (laneLen / chevCount);
          ctx.strokeStyle = isWindup ? 'rgba(255, 245, 168, 0.92)' : 'rgba(255, 210, 120, 0.5)';
          ctx.lineWidth = 2.4;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          for (let i = 0; i < chevCount; i++) {
            const cxPos = i * (laneLen / chevCount) + chevPhase;
            if (cxPos < ts * 0.25 || cxPos > laneLen - ts * 0.2) continue;
            ctx.beginPath();
            ctx.moveTo(cxPos - 7, -halfW * 0.48);
            ctx.lineTo(cxPos + 4, 0);
            ctx.lineTo(cxPos - 7, halfW * 0.48);
            ctx.stroke();
          }

          // Corridor border rails + landing target cap
          ctx.strokeStyle = isSlimePounce
            ? isWindup
              ? 'rgba(250, 204, 21, 0.94)'
              : 'rgba(134, 239, 172, 0.6)'
            : isWindup
              ? 'rgba(255, 108, 72, 0.92)'
              : 'rgba(255, 152, 74, 0.55)';
          ctx.lineWidth = 2;
          ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.roundRect(0, -halfW, laneLen, halfW * 2, halfW * 0.35);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.restore();
        }
      }

      // Reusable telegraphed close-range melee strike zone (e.g. Emerald Slime Hop-Bump — dodge out or Block Parry!)
      if (
        mon.meleeWindupUntil &&
        groundServerNow < mon.meleeWindupUntil &&
        mon.meleeTargetX !== undefined &&
        mon.meleeTargetY !== undefined
      ) {
        const wStart = mon.meleeWindupStartedAt ?? groundServerNow;
        const wDur = Math.max(1, mon.meleeWindupUntil - wStart);
        const prog = Math.min(1, Math.max(0, (groundServerNow - wStart) / wDur));
        const remMs = Math.max(0, mon.meleeWindupUntil - groundServerNow);
        const pxUnit = Math.max(2, Math.round(ts / 24));
        const tx = (mon.meleeTargetX + 0.5) * ts;
        const ty = (mon.meleeTargetY + 0.68) * ts;
        const maxR = ts * 0.82;
        const nearImpact = remMs < 150;
        const ringColor = nearImpact ? '#ffffff' : mon.sprite === 'slime' ? '#fde047' : '#fb923c';

        ctx.save();
        ctx.globalAlpha = 0.22 + prog * 0.24;
        ctx.fillStyle = nearImpact ? '#fef08a' : mon.sprite === 'slime' ? '#4ade80' : '#f97316';
        ctx.beginPath();
        ctx.ellipse(tx, ty, maxR * (0.35 + prog * 0.65), maxR * (0.35 + prog * 0.65) * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.88;
        drawPixelRing(ctx, tx, ty, maxR, ringColor, pxUnit, 0.56, nearImpact ? 2 : 1);
        ctx.restore();
      }
    }

    // Active Positional Ground-Circle Auras (e.g. Knight Circle of Protection, Starlight Well, Divine Sanctuary)
    const auraServerNow = this.snapshot.serverTime + Math.min(80, Math.max(0, now - this.snapshotReceivedAt));
    for (const aura of this.snapshot.groundAuras ?? []) {
      const remainingMs = aura.expiresAt - auraServerNow;
      if (remainingMs <= 0) continue;
      const cx = (aura.x + 0.5) * ts;
      const cy = (aura.y + 0.5) * ts;
      const rPx = aura.radius * ts;
      const isFriendly =
        aura.ownerId === this.self.id ||
        Boolean(this.self.partyId && aura.partyId === this.self.partyId);
      const isInside = isFriendly && Math.hypot(selfPos.x - aura.x, selfPos.y - aura.y) <= aura.radius + 0.15;
      const pulse = 0.78 + 0.22 * Math.sin(now / 260);
      const fadeAlpha = remainingMs < 1500 ? Math.max(0.2, remainingMs / 1500) : 1;
      const isDivineSanctuary = aura.kind === 'paladin_divine_aegis';
      const isManaWell = aura.kind === 'wizard_mana_well';
      const isWellWide = isManaWell && aura.mutatorId === 'wz_mut_well_wide';
      const isWellNova = isManaWell && aura.mutatorId === 'wz_mut_well_nova';
      const isCircleSanctify = aura.kind === 'knight_circle_of_protection' && aura.mutatorId === 'kn_mut_circle_wide';
      const isBastion = isDivineSanctuary && aura.mutatorId === 'pld_mut_aegis_bastion';
      const isWrath = isDivineSanctuary && aura.mutatorId === 'pld_mut_aegis_wrath';
      const rimColor = isWrath
        ? '#fb923c'
        : isDivineSanctuary
          ? '#fef08a'
          : isWellNova
            ? '#38bdf8'
            : isManaWell
              ? '#a78bfa'
              : aura.color;

      ctx.save();
      ctx.globalAlpha = fadeAlpha * (isFriendly ? 1 : 0.45);

      // Soft radiant ground fill via cached glow sprite (zero per-frame gradient allocation!)
      const auraGlow = this.getGlowSprite(`aura:${rimColor}:${isInside ? 1 : 0}`, [
        [0, `${rimColor}18`],
        [0.7, `${rimColor}${isInside ? '3c' : '26'}`],
        [1, `${rimColor}00`]
      ]);
      ctx.drawImage(auraGlow, cx - rPx, cy - rPx, rPx * 2, rPx * 2);

      if (isManaWell) {
        // WIZARD MANA WELL: Luminous 6-Pointed Starlight Astrolabe & Rotating Ley-Line Hexagram!
        ctx.strokeStyle = `${rimColor}48`;
        ctx.lineWidth = isInside ? 8.5 : 5.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = rimColor;
        ctx.lineWidth = isInside ? 3.2 : 2.4;
        ctx.beginPath();
        ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
        ctx.stroke();

        // Rotating inscribed 6-pointed arcane hexagram (two counter-pointing starlight triangles)
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((now / 2400) % (Math.PI * 2));
        for (const rotOff of [0, Math.PI / 3]) {
          ctx.beginPath();
          for (let i = 0; i < 3; i++) {
            const a = rotOff + (i * Math.PI * 2) / 3;
            const vx = Math.cos(a) * rPx * 0.92;
            const vy = Math.sin(a) * rPx * 0.92;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fillStyle = isWellNova ? 'rgba(56, 189, 248, 0.08)' : 'rgba(167, 139, 250, 0.09)';
          ctx.fill();
          ctx.strokeStyle = rotOff === 0 ? rimColor : '#e0f2fe';
          ctx.globalAlpha = fadeAlpha * (isInside ? 0.85 : 0.58) * pulse;
          ctx.lineWidth = isWellWide ? 2.2 : 1.7;
          ctx.stroke();
        }
        // 6 glowing amethyst/cyan crystal anchor nodes along the astrolabe ring
        ctx.globalAlpha = fadeAlpha * (isFriendly ? 0.96 : 0.5);
        for (let n = 0; n < 6; n++) {
          const a = (n * Math.PI) / 3;
          const nx = Math.cos(a) * rPx;
          const ny = Math.sin(a) * rPx;
          ctx.fillStyle = n % 2 === 0 ? '#67e8f9' : '#c4b5fd';
          ctx.fillRect(Math.round(nx - 3.5), Math.round(ny - 3.5), 7, 7);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(Math.round(nx - 1.5), Math.round(ny - 1.5), 3, 3);
        }
        ctx.restore();

        // Gently rising starlight mana motes drifting up out of the well!
        ctx.globalAlpha = fadeAlpha * (isInside ? 0.92 : 0.65);
        for (let m = 0; m < 6; m++) {
          const phase = ((now / 1400) + m / 6) % 1;
          const ma = m * 1.05 + now / 1900;
          const mr = rPx * (0.25 + (m % 3) * 0.24);
          const mx = Math.round(cx + Math.cos(ma) * mr);
          const my = Math.round(cy + Math.sin(ma) * mr - phase * ts * 0.85);
          ctx.fillStyle = m % 2 === 0 ? '#ffffff' : '#67e8f9';
          ctx.fillRect(mx - 1.5, my - 1.5, 3, 3);
        }
      } else if (isDivineSanctuary) {
        // Lv.30 PALADIN DIVINE SANCTUARY: SHARP 8-SIDED CATHEDRAL OCTAGON FORTRESS (architectural & angular — NOT a circle!)
        const traceOctagon = (ox: number, oy: number, rad: number) => {
          ctx.beginPath();
          for (let s = 0; s < 8; s++) {
            const a = (s * Math.PI) / 4 + Math.PI / 8;
            const vx = ox + Math.cos(a) * rad;
            const vy = oy + Math.sin(a) * rad;
            if (s === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
        };

        // Soft glowing cathedral floor wash clipped inside the 8 straight walls
        ctx.fillStyle = isWrath ? 'rgba(251, 146, 60, 0.14)' : 'rgba(254, 240, 138, 0.14)';
        traceOctagon(cx, cy, rPx);
        ctx.fill();

        // Double-beveled straight 8-sided fortress masonry border
        ctx.strokeStyle = `${rimColor}55`;
        ctx.lineWidth = isInside ? 10 : 7.2;
        traceOctagon(cx, cy, rPx);
        ctx.stroke();

        ctx.strokeStyle = rimColor;
        ctx.lineWidth = isInside ? 3.8 : 3.0;
        traceOctagon(cx, cy, rPx);
        ctx.stroke();

        ctx.strokeStyle = isWrath ? '#fde047' : '#ffffff';
        ctx.globalAlpha = fadeAlpha * (isInside ? 0.85 : 0.6) * pulse;
        ctx.lineWidth = 1.6;
        traceOctagon(cx, cy, rPx * 0.91);
        ctx.stroke();

        // 8 stationary marble-gold corner turret spires & edge battlements/wrath arcs!
        ctx.globalAlpha = fadeAlpha * (isFriendly ? 0.96 : 0.5);
        for (let s = 0; s < 8; s++) {
          const a = (s * Math.PI) / 4 + Math.PI / 8;
          const nextA = ((s + 1) * Math.PI) / 4 + Math.PI / 8;
          const vx = cx + Math.cos(a) * rPx;
          const vy = cy + Math.sin(a) * rPx;
          const nx = cx + Math.cos(nextA) * rPx;
          const ny = cy + Math.sin(nextA) * rPx;

          // Corner turret spire (diamond marble plinth + glowing gold top!)
          ctx.fillStyle = isWrath ? '#fb923c' : '#facc15';
          ctx.fillRect(Math.round(vx - 5), Math.round(vy - 8), 10, 12);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(Math.round(vx - 3), Math.round(vy - 6), 6, 7);

          if (isBastion) {
            // Bastion mutator: shield-wall battlements placed squarely along every straight edge!
            const mx = (vx + nx) * 0.5;
            const my = (vy + ny) * 0.5;
            ctx.fillStyle = '#facc15';
            ctx.fillRect(Math.round(mx - 6), Math.round(my - 5), 12, 9);
            ctx.fillStyle = '#fffbeb';
            ctx.fillRect(Math.round(mx - 3), Math.round(my - 3), 6, 5);
          }

          if (isWrath) {
            // Wrath mutator: jagged white-gold lightning arcs chaining between adjacent octagon corners!
            const jitter = Math.sin(now / 75 + s * 2.1) * 7;
            const midX = (vx + nx) * 0.5 + Math.cos(a + Math.PI / 8) * jitter;
            const midY = (vy + ny) * 0.5 + Math.sin(a + Math.PI / 8) * jitter;
            ctx.strokeStyle = s % 2 === 0 ? '#ffffff' : '#fde047';
            ctx.lineWidth = 2.0;
            ctx.beginPath();
            ctx.moveTo(vx, vy);
            ctx.lineTo(midX, midY);
            ctx.lineTo(nx, ny);
            ctx.stroke();
          }
        }

        // Inscribed rotating 8-point cathedral star inside the octagon!
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((now / 2000) % (Math.PI * 2));
        ctx.strokeStyle = isWrath ? '#fde047' : '#fffbeb';
        ctx.globalAlpha = fadeAlpha * (isInside ? 0.72 : 0.48) * pulse;
        ctx.lineWidth = 1.8;
        for (const offset of [0, Math.PI / 4]) {
          ctx.beginPath();
          for (let i = 0; i < 4; i++) {
            const a = offset + (i * Math.PI) / 2;
            const px0 = Math.cos(a) * rPx * 0.78;
            const py0 = Math.sin(a) * rPx * 0.78;
            if (i === 0) ctx.moveTo(px0, py0);
            else ctx.lineTo(px0, py0);
          }
          ctx.closePath();
          ctx.stroke();
        }
        ctx.restore();
      } else {
        // Outer glowing rim (Knight Circle of Protection keeps its smooth sacred circle!)
        ctx.strokeStyle = `${rimColor}48`;
        ctx.lineWidth = isInside ? 7.5 : 5.0;
        ctx.beginPath();
        ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = rimColor;
        ctx.lineWidth = isInside ? 3.0 : 2.2;
        ctx.beginPath();
        ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
        ctx.stroke();

        if (isCircleSanctify) {
          ctx.strokeStyle = '#ffffff';
          ctx.globalAlpha = fadeAlpha * (isInside ? 0.8 : 0.55) * pulse;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(cx, cy, rPx * 0.93, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Rotating dashed inner ring + orbiting light motes
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((now / 1800) % (Math.PI * 2));
        ctx.strokeStyle = '#fffbeb';
        ctx.globalAlpha = fadeAlpha * (isInside ? 0.85 : 0.58) * pulse;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, rPx * 0.84, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        const moteCount = isCircleSanctify ? 10 : 6;
        ctx.fillStyle = '#fffbeb';
        for (let i = 0; i < moteCount; i++) {
          const ang = (i * Math.PI * 2) / moteCount;
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * rPx * 0.84, Math.sin(ang) * rPx * 0.84, isCircleSanctify ? 2.8 : 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      const secsLeft = Math.max(1, Math.ceil(remainingMs / 1000));
      const tag = isInside ? `${aura.name} (${secsLeft}s • ACTIVE)` : `${aura.name} (${secsLeft}s)`;
      this.drawWorldLabel(
        ctx,
        tag,
        cx,
        cy + rPx + 13,
        isInside ? '#fef08a' : rimColor,
        getPixelIconCanvas('sparkle')
      );
      ctx.restore();
    }

    // Ground Loot with Unique Item Pixel Sprites & Diablo-Style Legendary Loot Beams
    const minLootRarity = this.self?.lootSettings?.minLootRarity;
    const lootLabels: Array<{
      text: string;
      x: number;
      y: number;
      color: string;
      icon: HTMLCanvasElement | null;
      priority: number;
    }> = [];
    const serverNow = this.snapshot.serverTime ?? Date.now();
    for (const loot of this.snapshot.loot) {
      if (loot.x < minTileX - 2 || loot.x > maxTileX + 2 || loot.y < minTileY - 2 || loot.y > maxTileY + 2) {
        continue;
      }
      if (loot.item && !loot.droppedById && !meetsLootRarityFilter(loot.item.rarity, minLootRarity)) {
        continue;
      }
      const cx = (loot.x + 0.5) * ts;
      const cy = (loot.y + 0.5) * ts;
      const color = loot.gold ? '#ffd54f' : RARITY_TABLE[loot.rarity].color;
      const remainingMs = loot.expiresAt - serverNow;
      const despawnBlink = remainingMs > 0 && remainingMs <= 10_000 ? 0.36 + 0.64 * Math.abs(Math.sin(now / 155)) : 1;

      if (loot.item && loot.rarity !== 'common') {
        const isMythic = loot.rarity === 'mythic';
        const isEpic = loot.rarity === 'epic';
        const isRare = loot.rarity === 'rare';
        const beamH = isMythic ? ts * 3.5 : isEpic ? ts * 2.65 : isRare ? ts * 1.9 : ts * 1.05;
        const outerW = isMythic ? 22 : isEpic ? 16 : isRare ? 12 : 9;
        const coreW = isMythic ? 6 : isEpic ? 4 : isRare ? 3 : 0;
        const shimmer = (0.78 + 0.22 * Math.sin(now / 155 + loot.x * 2.3)) * despawnBlink;

        ctx.save();
        // Outer colored light pillar
        const outerGrad = ctx.createLinearGradient(cx, cy + ts * 0.2, cx, cy - beamH);
        outerGrad.addColorStop(0, color);
        outerGrad.addColorStop(0.55, `${color}66`);
        outerGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = outerGrad;
        ctx.globalAlpha = (isMythic ? 0.62 : isEpic ? 0.52 : 0.4) * shimmer;
        ctx.fillRect(cx - outerW / 2, cy - beamH, outerW, beamH + ts * 0.16);

        // Bright white-hot inner vertical core for Rare / Epic / Mythic
        if (coreW > 0) {
          const coreGrad = ctx.createLinearGradient(cx, cy + ts * 0.14, cx, cy - beamH * 0.88);
          coreGrad.addColorStop(0, '#ffffff');
          coreGrad.addColorStop(0.35, color);
          coreGrad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = coreGrad;
          ctx.globalAlpha = (isMythic ? 0.88 : isEpic ? 0.72 : 0.52) * shimmer;
          ctx.fillRect(cx - coreW / 2, cy - beamH * 0.88, coreW, beamH * 0.88 + ts * 0.1);
        }

        // Rising pixel starlight motes floating up Epic & Mythic pillars
        if (isMythic || isEpic) {
          const moteCount = isMythic ? 6 : 4;
          for (let m = 0; m < moteCount; m++) {
            const phase = ((now / (isMythic ? 1150 : 1450) + m / moteCount + (loot.x * 0.17) % 1) % 1);
            const mx = cx + Math.sin(phase * Math.PI * 3 + m * 1.9) * (outerW * 0.44);
            const my = cy + ts * 0.1 - phase * beamH * 0.88;
            const mAlpha = Math.sin(phase * Math.PI) * (isMythic ? 0.95 : 0.78) * despawnBlink;
            ctx.globalAlpha = mAlpha;
            ctx.fillStyle = m % 2 === 0 ? '#ffffff' : color;
            const sz = isMythic && m % 2 === 0 ? 3 : 2;
            ctx.fillRect(Math.round(mx - sz / 2), Math.round(my - sz / 2), sz, sz);
          }
        }

        // Expanding pulsing beacon ring on the ground for Mythic / Epic drops
        if (isMythic || isEpic) {
          const ringT = (now / 1200 + loot.x * 0.3) % 1;
          ctx.globalAlpha = (1 - ringT) * (isMythic ? 0.82 : 0.6) * despawnBlink;
          ctx.strokeStyle = isMythic ? '#fff3b0' : color;
          ctx.lineWidth = isMythic ? 2.2 : 1.6;
          ctx.beginPath();
          ctx.ellipse(cx, cy + ts * 0.22, ts * (0.24 + ringT * 0.38), ts * (0.1 + ringT * 0.17), 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Subtle horizontal star flare at base of Mythic / Legendary drops
        if (isMythic) {
          const flareW = ts * (0.68 + 0.16 * Math.sin(now / 140));
          const flareGrad = ctx.createLinearGradient(cx - flareW, cy + ts * 0.16, cx + flareW, cy + ts * 0.16);
          flareGrad.addColorStop(0, 'rgba(255, 245, 196, 0)');
          flareGrad.addColorStop(0.5, 'rgba(255, 248, 210, 0.92)');
          flareGrad.addColorStop(1, 'rgba(255, 245, 196, 0)');
          ctx.globalAlpha = 0.85 * despawnBlink;
          ctx.fillStyle = flareGrad;
          ctx.fillRect(cx - flareW, cy + ts * 0.14, flareW * 2, 3);
        }
        ctx.restore();
      }

      const bob = Math.sin(now / 260 + loot.x * 1.7 + loot.y) * 2.2;
      // Ground shadow + subtle rarity halo ring underneath the dropped item
      ctx.save();
      ctx.globalAlpha = despawnBlink;
      ctx.fillStyle = 'rgba(0,0,0,0.46)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + ts * 0.24, ts * 0.24, ts * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();

      if (loot.item) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.globalAlpha = (loot.rarity === 'common' ? 0.35 : 0.72 + 0.18 * Math.sin(now / 200)) * despawnBlink;
        ctx.lineWidth = loot.rarity === 'common' ? 1.2 : 1.8;
        ctx.beginPath();
        ctx.ellipse(cx, cy + ts * 0.22, ts * 0.25, ts * 0.11, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const spriteKey = loot.gold ? 'gold' : (loot.item?.templateId ?? 'starlight_stone');
      const itemSprite = getItemSpriteCanvas(spriteKey);
      const drawSize = Math.round(ts * (loot.gold ? 0.62 : 0.72));
      ctx.drawImage(
        itemSprite,
        Math.round(cx - drawSize / 2),
        Math.round(cy - drawSize * 0.56 + bob),
        drawSize,
        drawSize
      );
      ctx.restore();

      if (loot.item && (loot.rarity !== 'common' || loot.item.kind === 'equipment' || loot.droppedById)) {
        const rarityIcon =
          loot.rarity === 'mythic'
            ? getPixelIconCanvas('star')
            : loot.rarity === 'epic'
              ? getPixelIconCanvas('sparkle')
              : null;
        const priority =
          loot.rarity === 'mythic'
            ? 5
            : loot.rarity === 'epic'
              ? 4
              : loot.rarity === 'rare'
                ? 3
                : loot.rarity === 'uncommon'
                  ? 2
                  : 1;
        const upgTxt = loot.item.upgradeLevel > 0 ? ` +${loot.item.upgradeLevel}` : '';
        const qtyTxt = loot.item.quantity > 1 ? ` ×${loot.item.quantity}` : '';
        lootLabels.push({
          text: `${loot.item.name}${upgTxt}${qtyTxt}`,
          x: cx,
          y: cy - drawSize * 0.58 - 4 + bob * 0.4,
          color,
          icon: rarityIcon,
          priority
        });
      } else if (loot.gold) {
        lootLabels.push({
          text: `${loot.gold}g`,
          x: cx,
          y: cy - drawSize * 0.52 - 3,
          color: '#ffd54f',
          icon: null,
          priority: 0
        });
      }
    }

    // Render persistent world-locked ground contact decals (boot prints, pressed grass, paw tracks & wet slime ooze!)
    for (let i = this.groundDecals.length - 1; i >= 0; i--) {
      const dec = this.groundDecals[i];
      const elapsed = now - dec.createdAt;
      if (elapsed >= dec.durationMs) {
        this.groundDecals.splice(i, 1);
        continue;
      }
      const life = elapsed / dec.durationMs;
      // Hold strong for the first 55% of life, then fade smoothly away
      const fade = life < 0.55 ? 1 : 1 - (life - 0.55) / 0.45;
      const gx = dec.x * ts;
      const gy = dec.y * ts;
      ctx.save();
      ctx.translate(gx, gy);
      if (dec.kind === 'slime_ooze') {
        // Wet translucent emerald slime smear + tiny glossy highlight pixel glued to the ground!
        ctx.globalAlpha = fade * 0.52;
        ctx.fillStyle = dec.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, dec.rx, dec.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        if (dec.highlight) {
          ctx.globalAlpha = fade * 0.65;
          ctx.fillStyle = dec.highlight;
          ctx.fillRect(Math.round(-dec.rx * 0.35), Math.round(-dec.ry * 0.35), 2, 1.5);
        }
      } else {
        // Crisp grounded boot sole / pressed grass / paw track aligned to step direction
        ctx.rotate(dec.angle);
        ctx.globalAlpha = fade * (dec.kind === 'boot' ? 0.44 : dec.kind === 'grass_step' ? 0.36 : 0.32);
        ctx.fillStyle = dec.color;
        ctx.fillRect(Math.round(-dec.rx), Math.round(-dec.ry), Math.max(2, Math.round(dec.rx * 2)), Math.max(2, Math.round(dec.ry * 2)));
        if (dec.kind === 'boot') {
          // Tiny heel mark just behind the sole so boot prints read naturally on dirt/sand/snow!
          ctx.fillRect(Math.round(-dec.rx - 2), Math.round(-dec.ry * 0.8), 2, Math.max(2, Math.round(dec.ry * 1.6)));
        }
      }
      ctx.restore();
    }

    // Render subtle footstep dust puffs & Wizard levitation sparkles beneath characters
    if (this.trails.length > 0) {
      ctx.save();
      for (let i = this.trails.length - 1; i >= 0; i--) {
        const pt = this.trails[i];
        const elapsed = now - pt.createdAt;
        if (elapsed >= pt.durationMs) {
          this.trails.splice(i, 1);
          continue;
        }
        const t = elapsed / pt.durationMs;
        const x = (pt.x + pt.vx * t) * ts;
        const y = (pt.y + pt.vy * t) * ts;
        const sz = Math.max(1.5, pt.size * (1 - t * 0.35));
        ctx.globalAlpha = (1 - t) * 0.72;
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(x - sz), Math.round(y - sz), Math.round(sz * 2), Math.round(sz * 2));
      }
      ctx.restore();
    }

    // 3. Y-Sorted 2.5D Depth Pass (trees, cottages, village props, obelisks, NPCs, monsters, and players)
    interface DepthDrawItem {
      sortY: number;
      draw: () => void;
    }
    const yItems: DepthDrawItem[] = [];
    const labelDraws: Array<() => void> = [];
    const bubbleDraws: Array<() => void> = [];

    // De-overlap stacked ground loot labels so nearby drops never collide visually
    if (lootLabels.length > 0) {
      lootLabels.sort((a, b) => b.priority - a.priority || b.y - a.y);
      const placed: Array<{ x: number; y: number }> = [];
      for (const ll of lootLabels) {
        let ly = ll.y;
        for (let pass = 0; pass < 6; pass++) {
          let bumped = false;
          for (const prev of placed) {
            if (Math.abs(ll.x - prev.x) < 84 && Math.abs(ly - prev.y) < 15) {
              ly = prev.y - 15;
              bumped = true;
            }
          }
          if (!bumped) break;
        }
        placed.push({ x: ll.x, y: ly });
        const drawX = ll.x;
        const drawY = ly;
        const drawText = ll.text;
        const drawColor = ll.color;
        const drawIcon = ll.icon;
        labelDraws.push(() => {
          this.drawWorldLabel(ctx, drawText, drawX, drawY, drawColor, drawIcon);
        });
      }
    }

    // Tall 44x56 sculpted trees & 2.5D Y-sorted carved fountains (matching foot-anchored colliders!)
    for (let y = minTileY; y <= maxTileY; y++) {
      const row = this.map.tiles[y];
      for (let x = minTileX; x <= maxTileX; x++) {
        const tile = row[x];
        if (tile === 'tree') {
          const treeImg = tileAtlas.treeCanopies[hash2d(x, y, 313) % tileAtlas.treeCanopies.length];
          const flipTree = (hash2d(x, y, 409) & 1) === 1;
          const sizeScale = 0.94 + (hash2d(x, y, 521) % 13) * 0.01;
          yItems.push({
            sortY: (y + 0.96) * ts,
            draw: () => {
              const drawW = ts * (treeImg.width / 32) * sizeScale;
              const drawH = ts * (treeImg.height / 32) * sizeScale;
              const metrics = getSpriteGroundMetrics(treeImg);
              const groundY = (y + 0.96) * ts;
              const drawX = (x + 0.5) * ts - drawW / 2;
              const drawY = groundY - metrics.bottomFrac * drawH;
              const baseHalfW = Math.max(ts * 0.22, drawW * metrics.baseHalfWFrac);
              const sharpTree = this.sharp(treeImg);
              this.drawDappledCanopyShade(ctx, (x + 0.5) * ts, groundY, drawW, x * 11 + y * 7);
              this.drawGroundedContactShadow(ctx, (x + 0.5) * ts, groundY, baseHalfW);
              if (flipTree) {
                ctx.save();
                ctx.translate(drawX + drawW, drawY);
                ctx.scale(-1, 1);
                ctx.drawImage(sharpTree, 0, 0, drawW, drawH);
                ctx.restore();
              } else {
                ctx.drawImage(sharpTree, drawX, drawY, drawW, drawH);
              }
              this.drawGroundEmbeddingDetail(ctx, (x + 0.5) * ts, groundY, baseHalfW, 'grass', x * 11 + y * 7);
            }
          });
        } else if (tile === 'fountain') {
          const fountainImg = tileAtlas.fountainFrames[fountainFrame];
          yItems.push({
            sortY: (y + 0.72) * ts,
            draw: () => {
              ctx.drawImage(this.sharp(fountainImg), x * ts, y * ts, ts + 0.75, ts + 0.75);
            }
          });
        }
      }
    }

    // Medieval Valenhold Village Cottages, Frontier Bastion Garrison, Mirrorlake Boathouse, Meadows Old Mill, Quarry Shack, Sunbrook Hamlet, Highland Watchpost, Briarwood Chapel & Starfall Outposts
    const zoneBuildings = getZoneBuildings(this.map.id);
    if (zoneBuildings.length > 0) {
      const eavePadTiles = BUILDING_EAVE_PAD_TILES;
      for (const b of zoneBuildings) {
        const img = sceneryAtlas.buildings.get(b.kind);
        if (!img) continue;
        const visualTilesW = b.w + eavePadTiles * 2;
        const tileUnit = img.width / visualTilesW;
        const visualTilesH = img.height / tileUnit;
        const basePadTiles = BUILDING_BASE_PAD_PX / tileUnit;
        const overhangTiles = Math.max(0.5, visualTilesH - basePadTiles - b.h);
        // Viewport-cull buildings completely outside visible camera bounds (including roof overhang & east shadow)
        if (
          b.x + b.w + eavePadTiles + 1 < minTileX ||
          b.x - eavePadTiles > maxTileX ||
          b.y + b.h + 1 < minTileY ||
          b.y - overhangTiles - 1.5 > maxTileY
        ) {
          continue;
        }
        yItems.push({
          sortY: (b.y + b.h) * ts,
          draw: () => {
            // Seat each building's actual foundation plinth flush onto (b.y + b.h) * ts (zero floating gap!)
            const drawX = (b.x - eavePadTiles) * ts;
            const drawY = (b.y - overhangTiles) * ts;
            const drawW = visualTilesW * ts;
            const drawH = visualTilesH * ts;

            // Grounded directional east-wall & flush foundation plinth cast shadow (matching top-left sunlight, zero floating gap!)
            const pxU = Math.max(2, Math.round(ts / 24));
            const footX = b.x * ts;
            const footRight = (b.x + b.w) * ts;
            const footW = footRight - footX;
            const plinthY = (b.y + b.h) * ts;
            const eastShadowW = Math.max(pxU * 3, Math.round(ts * 0.28));
            const eastTopY = (b.y + Math.max(0.25, b.h - 1.55)) * ts;
            const eastH = Math.max(pxU * 4, plinthY - eastTopY);
            // Stepped east wall cast shadow tapering diagonally near roofline
            ctx.fillStyle = 'rgba(16, 13, 10, 0.14)';
            ctx.fillRect(footRight - pxU, eastTopY + pxU * 2, eastShadowW + pxU, Math.max(pxU * 2, eastH - pxU * 2));
            ctx.fillRect(footRight - pxU, eastTopY, Math.round(eastShadowW * 0.62) + pxU, pxU * 2);
            // Tight flush plinth contact lip hugging the foundation stones
            ctx.fillStyle = 'rgba(16, 12, 9, 0.24)';
            ctx.fillRect(footX + pxU, plinthY - pxU, footW + Math.round(eastShadowW * 0.55) - pxU, pxU * 2);
            ctx.fillStyle = 'rgba(16, 12, 9, 0.10)';
            ctx.fillRect(footX + pxU * 2, plinthY + pxU, footW + Math.round(eastShadowW * 0.75) - pxU * 2, pxU);

            ctx.drawImage(this.sharp(img), drawX, drawY, drawW, drawH);

            // Cozy rising pixel chimney smoke (+ glowing orange embers & warm hearth spill on Orin's Forge!)
            if (b.hasChimneySmoke) {
              const isForgeBldg = b.kind === 'cottage_forge';
              if (isForgeBldg) {
                // Flickering molten hearth glow pulsing from the right-side open lean-to brick furnace arch!
                const hearthFlick = 0.28 + 0.14 * Math.sin(now / 115) + 0.08 * Math.cos(now / 67);
                const forgeHearthHalo = this.getGlowSprite('forge_hearth_halo', [
                  [0, 'rgba(255, 224, 138, 0.52)'],
                  [0.45, 'rgba(251, 146, 60, 0.22)'],
                  [1, 'rgba(234, 88, 12, 0)']
                ]);
                ctx.globalAlpha = hearthFlick;
                ctx.fillStyle = '#fb923c';
                ctx.fillRect(
                  Math.round(drawX + drawW * 0.71),
                  Math.round(drawY + drawH * 0.64),
                  Math.round(drawW * 0.16),
                  Math.round(drawH * 0.14)
                );
                ctx.globalAlpha = hearthFlick * 0.85;
                ctx.fillStyle = '#fef08a';
                ctx.fillRect(
                  Math.round(drawX + drawW * 0.74),
                  Math.round(drawY + drawH * 0.69),
                  Math.round(drawW * 0.10),
                  Math.round(drawH * 0.07)
                );
                // Defer warm molten amber spill into batched additive glow pass (zero mid-Y-sort GPU blend flush!)
                this.deferredAdditiveHalos.push({
                  sprite: forgeHearthHalo,
                  wx: Math.round(drawX + drawW * 0.79),
                  wy: Math.round(drawY + drawH * 0.73),
                  radius: Math.round(ts * 1.15 * (0.94 + hearthFlick * 0.15)),
                  alpha: 0.42 + hearthFlick * 0.35
                });
              }
              const puffCount = isForgeBldg ? 4 : 3;
              const chimneyFracX =
                b.kind === 'cottage_thatch' || b.kind === 'cottage_watchhouse'
                  ? 0.84
                  : isForgeBldg
                    ? 0.12
                    : 0.19;
              for (let s = 0; s < puffCount; s++) {
                const cycle = ((now / (isForgeBldg ? 1450 : 1800) + s * (1 / puffCount)) % 1);
                const sx = drawX + drawW * chimneyFracX + Math.sin(cycle * Math.PI * 2 + s) * 4 + cycle * 6;
                const sy = drawY + ts * 0.1 - cycle * ts * 0.92;
                const r = (3 + cycle * 4) * (ts / 48);
                ctx.globalAlpha = (1 - cycle) * (isForgeBldg ? 0.52 : 0.42);
                ctx.fillStyle = isForgeBldg && s % 2 === 0 && cycle < 0.42 ? '#fb923c' : '#e8e4dc';
                ctx.fillRect(Math.round(sx - r / 2), Math.round(sy - r / 2), Math.round(r), Math.round(r));
              }
              ctx.globalAlpha = 1;
            }

            // Floating arcane starlight motes orbiting Archmage Selene's Magical Tower spire!
            if (b.hasArcaneSparks) {
              ctx.save();
              for (let s = 0; s < 5; s++) {
                const cycle = ((now / 2200 + s * 0.2) % 1);
                const angle = now * 0.002 + s * 1.25;
                const sx = drawX + drawW * 0.5 + Math.cos(angle) * ts * (0.45 + 0.25 * (1 - cycle));
                const sy = drawY + ts * 1.15 - cycle * ts * 1.1;
                ctx.globalAlpha = Math.sin(cycle * Math.PI) * 0.88;
                ctx.fillStyle = s % 2 === 0 ? '#7dd3fc' : '#e9d5ff';
                ctx.fillRect(Math.round(sx - 1.5), Math.round(sy - 1.5), 3, 3);
              }
              ctx.restore();
            }
          }
        });
      }
    }
    // Gently bobbing moored wooden skiffs on Mirrorlake Shores for living lakeside charm
    if (this.map.id === 'mirrorlake') {
      const skiffs = [
        { x: 15.8, y: 13.8, phase: 0, flip: false },
        { x: 10.6, y: 15.5, phase: 2.2, flip: true }
      ];
      for (const sk of skiffs) {
        yItems.push({
          sortY: (sk.y + 0.85) * ts,
          draw: () => {
            const bob = Math.sin(now / 620 + sk.phase) * 2;
            const sx = sk.x * ts;
            const sy = sk.y * ts + bob;
            const bw = ts * 1.55;
            const bh = ts * 0.78;
            ctx.save();
            // Subtle dark hull reflection + shimmering pixel water wake ripples beneath the skiff
            ctx.fillStyle = 'rgba(14, 38, 62, 0.30)';
            ctx.fillRect(sx + Math.round(bw * 0.10), sy + bh - 3, Math.round(bw * 0.80), 4);
            ctx.fillRect(sx + Math.round(bw * 0.18), sy + bh + 1, Math.round(bw * 0.64), 2);
            const ripShift = Math.round(Math.sin(now / 420 + sk.phase) * 2);
            const ripAlpha = 0.26 + 0.14 * Math.sin(now / 420 + sk.phase);
            ctx.fillStyle = `rgba(186, 230, 253, ${ripAlpha.toFixed(2)})`;
            ctx.fillRect(sx + 2 + ripShift, sy + bh - 1, bw - 4, 2);
            ctx.fillRect(sx + 10 - ripShift, sy + bh + 3, bw - 20, 2);
            // Crisp native pixel-art clinker lake skiff
            const sharpBoat = this.sharp(sceneryAtlas.rowboat);
            if (sk.flip) {
              ctx.translate(sx + bw, sy);
              ctx.scale(-1, 1);
              ctx.drawImage(sharpBoat, 0, 0, bw, bh);
            } else {
              ctx.drawImage(sharpBoat, sx, sy, bw, bh);
            }
            ctx.restore();
          }
        });
      }
    }
    if (isValenhold) {

      // Subtle Fountain Plaza mist & water sparkles
      yItems.push({
        sortY: 16.6 * ts,
        draw: () => {
          ctx.save();
          for (let i = 0; i < 8; i++) {
            const cycle = (now / 1550 + i * 0.125) % 1;
            const ang = i * 0.785 + Math.sin(now * 0.0014 + i) * 0.25;
            const rad = ts * (0.18 + cycle * 0.52);
            const sx = 22.0 * ts + Math.cos(ang) * rad;
            const sy = 15.85 * ts - Math.sin(cycle * Math.PI) * ts * 0.48 + Math.sin(ang) * rad * 0.35;
            ctx.globalAlpha = Math.sin(cycle * Math.PI) * 0.82;
            ctx.fillStyle = i % 2 === 0 ? '#e0f2fe' : '#7dd3fc';
            const sz = i % 3 === 0 ? 3 : 2;
            ctx.fillRect(Math.round(sx), Math.round(sy), sz, sz);
          }
          ctx.restore();
        }
      });
    }

    // Living Town & Interior Life: Road-Following Town Guards (with day/night watch shifts & lanterns),
    // Bustling Town Civilians, Working Interior Staff (Bank Clerks, Shopkeepers, Scribes, Groomers, Cooks, Apprentices),
    // Patrons, and Animated Pet Sanctuary Companions!
    const livingDayPhase = this.dayNightCycle ? ((Date.now() / 1000) % 1440) / 1440 : 0.35;
    const livingActors = getLivingActorsForZone(this.map.id, now, livingDayPhase, dayNightNightWeight);
    for (const actor of livingActors) {
      const gx = actor.x;
      const gy = actor.y;
      if (gx >= minTileX - 2 && gx <= maxTileX + 2 && gy >= minTileY - 2 && gy <= maxTileY + 2) {
        yItems.push({
          sortY: (gy + 0.96) * ts,
          draw: () => {
            const px = gx * ts;
            const py = gy * ts;
            const actorSprite = getCharacterSprite(
              actor.spec.classId,
              actor.pose,
              actor.spec.equipped,
              actor.spec.cosmetics,
              actor.view5.aimDeg,
              actor.isAimingWeapon,
              actor.weaponsSheathed
            );
            const actorSize = ts * 1.5;
            const actorX = px - (actorSize - ts) / 2;
            const actorTopY = py + ts * 0.975 - actorSize * (43.5 / 48);
            const sharpActor = this.sharp(actorSprite);
            this.drawGroundedContactShadow(ctx, px + ts * 0.5, py + ts * 0.96, ts * 0.28);
            ctx.save();
            if (actor.view5.flipX) {
              ctx.translate(actorX + actorSize, actorTopY);
              ctx.scale(-1, 1);
              ctx.drawImage(sharpActor, 0, 0, actorSize, actorSize);
            } else {
              ctx.drawImage(sharpActor, actorX, actorTopY, actorSize, actorSize);
            }
            ctx.restore();

            // Night-watch guards carry a warm handheld brass watch-lantern illuminating the boulevard!
            if (actor.carriesLantern) {
              const lanternX = px + ts * (actor.view5.flipX ? 0.24 : 0.76);
              const lanternY = py + ts * 0.42;
              ctx.save();
              ctx.fillStyle = '#1c140f';
              ctx.fillRect(Math.round(lanternX) - 2, Math.round(lanternY) - 2, 5, 6);
              ctx.fillStyle = '#f59e0b';
              ctx.fillRect(Math.round(lanternX) - 1, Math.round(lanternY) - 1, 3, 4);
              ctx.fillStyle = '#fef9c3';
              ctx.fillRect(Math.round(lanternX) - 1, Math.round(lanternY), 2, 2);
              ctx.restore();
              const lanternHalo = this.getGlowSprite('guard_lantern_glow', [
                [0, 'rgba(255, 240, 184, 0.52)'],
                [0.45, 'rgba(245, 166, 62, 0.22)'],
                [1, 'rgba(245, 166, 62, 0)']
              ]);
              this.deferredAdditiveHalos.push({
                sprite: lanternHalo,
                wx: lanternX,
                wy: lanternY,
                radius: ts * 1.28,
                alpha: Math.min(0.88, 0.45 + dayNightNightWeight * 0.45)
              });
            }

            if (actor.activity) {
              drawLivingActivityMicroFx(ctx, actor, px + ts * 0.5, actorTopY, ts, now);
            }
          }
        });
      }

      // Companion pet trotting happily behind town civilians (e.g. Lina & her Valen Pup!)
      if (actor.companionPetState) {
        const cp = actor.companionPetState;
        if (cp.x >= minTileX - 2 && cp.x <= maxTileX + 2 && cp.y >= minTileY - 2 && cp.y <= maxTileY + 2) {
          const petCanvas = getPetSpriteCanvas(cp.petId, cp.pose, cp.view);
          const sharpPet = this.sharp(petCanvas);
          const petW = ts * 0.78;
          const petH = petW * (20 / 24);
          const petCenterX = (cp.x + 0.5) * ts;
          const petDrawX = petCenterX - petW / 2;
          const petGroundY = (cp.y + 0.94) * ts;
          const drawTop = petGroundY - petH * 0.94;
          yItems.push({
            sortY: petGroundY,
            draw: () => {
              this.drawGroundedContactShadow(ctx, petCenterX, petGroundY, ts * 0.2, 0.85);
              ctx.save();
              if (cp.flipX) {
                ctx.translate(petDrawX + petW, drawTop);
                ctx.scale(-1, 1);
                ctx.drawImage(sharpPet, 0, 0, petW, petH);
              } else {
                ctx.drawImage(sharpPet, petDrawX, drawTop, petW, petH);
              }
              ctx.restore();
            }
          });
        }
      }
    }

    // Live frolicking & napping companion pets inside Valenhold Pet Sanctuary's grass playpens!
    const sanctuaryPets = getLivingSanctuaryPetsForZone(this.map.id, now);
    for (const sp of sanctuaryPets) {
      if (sp.x < minTileX - 2 || sp.x > maxTileX + 2 || sp.y < minTileY - 2 || sp.y > maxTileY + 2) {
        continue;
      }
      const petCanvas = getPetSpriteCanvas(sp.spec.petId, sp.pose, sp.view);
      const sharpPet = this.sharp(petCanvas);
      const petW = ts * 0.82;
      const petH = petW * (20 / 24);
      const petCenterX = (sp.x + 0.5) * ts;
      const petDrawX = petCenterX - petW / 2;
      const petGroundY = (sp.y + 0.94) * ts;
      const drawTop = petGroundY - petH * 0.94;
      yItems.push({
        sortY: petGroundY,
        draw: () => {
          this.drawGroundedContactShadow(ctx, petCenterX, petGroundY, ts * 0.22, 0.85);
          ctx.save();
          if (sp.flipX) {
            ctx.translate(petDrawX + petW, drawTop);
            ctx.scale(-1, 1);
            ctx.drawImage(sharpPet, 0, 0, petW, petH);
          } else {
            ctx.drawImage(sharpPet, petDrawX, drawTop, petW, petH);
          }
          ctx.restore();
          if (sp.isSleeping) {
            const zPhase = (now / 1500 + sp.spec.phaseOffsetMs * 0.001) % 1;
            const zAlpha = Math.sin(zPhase * Math.PI) * 0.78;
            if (zAlpha > 0.1) {
              ctx.save();
              ctx.globalAlpha = zAlpha;
              ctx.font = 'bold 10px monospace';
              ctx.fillStyle = '#fef9c3';
              ctx.fillText('z', Math.round(petCenterX + 4), Math.round(drawTop - zPhase * 9));
              ctx.restore();
            }
          }
        }
      });
    }

    // Moored Caravel Foreground Mast, Shrouds & Billowing Sail (seated directly into deck mast collar at y=shipY+1.2375*ts!)
    if (this.map.id === 'tutorial_harbor') {
      yItems.push({
        sortY: 12.35 * ts,
        draw: () => {
          ctx.drawImage(
            this.sharp(sceneryAtlas.boatSail),
            27.6 * ts,
            (10.75 - 2.3625) * ts + boatBobPx,
            5.4 * ts,
            3.825 * ts
          );
        }
      });
    } else if (this.map.id === 'mirrorlake') {
      yItems.push({
        sortY: 16.35 * ts,
        draw: () => {
          ctx.drawImage(
            this.sharp(sceneryAtlas.boatSailWest),
            22.0 * ts,
            (14.75 - 2.3625) * ts + boatBobPx,
            5.4 * ts,
            3.825 * ts
          );
        }
      });
    }

    const standingProps = this.getMapProps();
    if (standingProps) {
      const standingKindCount = new Map<string, number>();
      const standingMapSeed = this.map.id.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 17);
      for (const prop of standingProps) {
        if (prop.groundLayer) continue;
        const standingKindIdx = standingKindCount.get(prop.kind) ?? 0;
        standingKindCount.set(prop.kind, standingKindIdx + 1);
        if (isArchwayPropKind(prop.kind)) {
          if (prop.x < minTileX - 5 || prop.x > maxTileX + 5 || prop.y < minTileY - 3 || prop.y > maxTileY + 3) {
            continue;
          }
          const archGeom = getArchwayGeometry(prop);
          const archZoneId = this.map.id;
          const archHelpers = {
            drawContactShadow: (shadowCx: number, shadowGroundY: number, halfW: number) =>
              this.drawGroundedContactShadow(ctx, shadowCx, shadowGroundY, halfW),
            drawGroundEmbedding: (
              embCx: number,
              embGroundY: number,
              halfW: number,
              tile: TileType | undefined,
              seed: number
            ) => this.drawGroundEmbeddingDetail(ctx, embCx, embGroundY, halfW, tile ?? 'stone', seed),
            getTileAt: (tx: number, ty: number) => this.getTileAt(tx, ty)
          };
          // Pass 1: Solid flanking pillars grounded at road curbs (Y-sorted with heroes!)
          yItems.push({
            sortY: (prop.y + 0.96) * ts,
            draw: () => {
              drawArchwayPillars(ctx, prop, archGeom, ts, archZoneId, archHelpers);
            }
          });
          // Pass 2: Overhead lintel / stone vault / banners / swaying lanterns (draws ABOVE heroes walking under!)
          yItems.push({
            sortY: (prop.y + 1.28) * ts,
            draw: () => {
              const glows = drawArchwayOverhead(ctx, prop, archGeom, ts, now, archZoneId);
              if (glows.length > 0) {
                const haloAlpha = this.map?.isInterior
                  ? 0.64
                  : Math.min(0.92, 0.30 + Math.max(0, dayNightNightWeight - 0.08) * 0.72);
                for (const g of glows) {
                  const sprite =
                    g.colorKind === 'arcane'
                      ? this.getGlowSprite('arch_arcane_glow', [
                          [0, 'rgba(186, 230, 253, 0.48)'],
                          [0.45, 'rgba(56, 189, 248, 0.20)'],
                          [1, 'rgba(56, 189, 248, 0)']
                        ])
                      : g.colorKind === 'ember'
                        ? this.getGlowSprite('arch_ember_glow', [
                            [0, 'rgba(254, 240, 138, 0.52)'],
                            [0.45, 'rgba(249, 115, 22, 0.24)'],
                            [1, 'rgba(234, 88, 12, 0)']
                          ])
                        : this.getGlowSprite('arch_warm_glow', [
                            [0, 'rgba(255, 244, 196, 0.48)'],
                            [0.45, 'rgba(249, 178, 72, 0.20)'],
                            [1, 'rgba(235, 136, 44, 0)']
                          ]);
                  const flick = 0.93 + 0.07 * Math.sin(now / 220 + g.wx * 0.05);
                  this.deferredAdditiveHalos.push({
                    sprite,
                    wx: g.wx,
                    wy: g.wy,
                    radius: g.radius * flick,
                    alpha: haloAlpha
                  });
                }
              }
            }
          });
          continue;
        }
        if (prop.x < minTileX - 3 || prop.x > maxTileX + 3 || prop.y < minTileY - 2 || prop.y > maxTileY + 2) {
          continue;
        }
        const seedX = Math.round(prop.x * 13);
        const seedY = Math.round(prop.y * 17);
        const variantPool = prop.kind === 'brazier' ? undefined : sceneryAtlas.propVariants.get(prop.kind);
        const kindOffset = hash2d(standingMapSeed, prop.kind.length * 19 + prop.kind.charCodeAt(0), 73);
        const img =
          prop.kind === 'brazier'
            ? sceneryAtlas.brazierFrames[brazierFrame]
            : variantPool && variantPool.length > 0
              ? variantPool[(kindOffset + standingKindIdx) % variantPool.length]
              : sceneryAtlas.props.get(prop.kind);
        if (!img) continue;
        const canMirrorProp =
          prop.kind === 'fallen_log' ||
          prop.kind === 'stump' ||
          prop.kind === 'rock' ||
          prop.kind === 'barrel_cluster' ||
          prop.kind === 'supply_crates' ||
          prop.kind === 'ruin_pillar' ||
          prop.kind === 'waymarker' ||
          prop.kind === 'flower_planter';
        const flipProp = canMirrorProp && ((hash2d(seedX, seedY, 97) + standingKindIdx) & 1) === 1;
        const isVault = prop.kind === 'vault_door';
        const isCounter =
          prop.kind === 'bank_counter' ||
          prop.kind === 'bank_teller_station' ||
          prop.kind === 'bank_service_counter' ||
          prop.kind === 'shop_counter' ||
          prop.kind === 'shop_register_counter';
        const isProportionalProp =
          prop.kind === 'street_lamp' ||
          prop.kind === 'market_stall' ||
          prop.kind === 'flower_planter' ||
          prop.kind === 'town_bench' ||
          prop.kind === 'barrel_cluster' ||
          prop.kind === 'ruin_pillar' ||
          prop.kind === 'waymarker' ||
          prop.kind === 'fallen_log' ||
          prop.kind === 'hunter_tent' ||
          prop.kind === 'shipwreck_hull';
        const isGroundedProp =
          isProportionalProp ||
          prop.kind === 'brazier' ||
          prop.kind === 'stump' ||
          prop.kind === 'rock' ||
          prop.kind === 'coin_chest' ||
          prop.kind === 'gold_bullion_stack' ||
          prop.kind === 'ledger_desk' ||
          prop.kind === 'velvet_stanchion' ||
          prop.kind === 'shop_display_rack' ||
          prop.kind === 'study_table' ||
          prop.kind === 'pet_grooming_table' ||
          prop.kind === 'tailor_mannequin' ||
          prop.kind === 'apothecary_bench' ||
          prop.kind === 'supply_crates' ||
          prop.kind === 'banquet_table' ||
          prop.kind === 'arcane_crystal' ||
          prop.kind === 'spell_pedestal' ||
          prop.kind === 'knight_armor_stand' ||
          prop.kind === 'war_table' ||
          prop.kind === 'archery_target' ||
          prop.kind === 'bow_rack' ||
          prop.kind === 'grindstone' ||
          prop.kind === 'quench_trough' ||
          prop.kind === 'coal_bin' ||
          prop.kind === 'ingot_stack' ||
          prop.kind === 'ore_minecart' ||
          prop.kind === 'weapon_rack' ||
          prop.kind === 'smith_tool_rack' ||
          prop.kind === 'bellows_hearth' ||
          prop.kind === 'workbench_tools' ||
          prop.kind === 'bakery_oven' ||
          prop.kind === 'dough_table' ||
          prop.kind === 'millstone_wheel' ||
          prop.kind === 'chapel_pew' ||
          prop.kind === 'marble_planter' ||
          prop.kind === 'grandfather_clock' ||
          prop.kind === 'ale_keg_rack' ||
          prop.kind === 'tavern_stool' ||
          prop.kind === 'pastry_display_case' ||
          prop.kind === 'flour_sack_stack' ||
          prop.kind === 'brass_globe' ||
          prop.kind === 'styling_chair' ||
          prop.kind === 'fabric_bolt_rack' ||
          prop.kind === 'apothecary_cot' ||
          prop.kind === 'oar_net_rack' ||
          prop.kind === 'fish_ice_crate';
        const isTellerGrille = prop.kind === 'teller_grille';
        const isWallLockbox = prop.kind === 'safe_deposit_wall';
        const isVelvetRopeV = prop.kind === 'velvet_rope_v';
        const isVelvetRopeH = prop.kind === 'velvet_rope_h';
        yItems.push({
          sortY:
            (prop.y +
              (isVault || isWallLockbox
                ? 0.65
                : isVelvetRopeV
                  ? 0.4
                  : isVelvetRopeH
                    ? 0.9
                    : isTellerGrille
                      ? 1.06
                      : isCounter
                        ? 0.94
                        : 0.92)) *
            ts,
          draw: () => {
            const propDrawX = prop.x * ts;
            let propDrawY = prop.y * ts;
            if (isVault) {
              const drawW = ts * 2.15;
              const drawH = ts * 1.6;
              const drawX = (prop.x + 0.5) * ts - drawW / 2;
              const drawY = (prop.y + 0.5) * ts - drawH * 0.72;
              this.drawGroundedContactShadow(ctx, (prop.x + 0.5) * ts, drawY + drawH - 2, drawW * 0.44);
              ctx.drawImage(this.sharp(img), drawX, drawY, drawW, drawH);
            } else if (prop.kind === 'shield_banner') {
              // Grounded contact shadow under stone pedestal; only the middle cloth band flutters in the breeze
              this.drawGroundedContactShadow(
                ctx,
                (prop.x + 0.5) * ts,
                (prop.y + 0.94) * ts,
                ts * 0.24
              );
              const sharpBanner = this.sharp(img);
              const sScale = sharpBanner.width / Math.max(1, img.width);
              const sway = Math.sin(now / 420 + prop.x * 1.7 + prop.y) * 1.0;
              const topFrac = 0.20;
              const baseFrac = 0.72;
              const srcTop = Math.round(img.height * topFrac) * sScale;
              const srcBase = Math.round(img.height * baseFrac) * sScale;
              const dstTop = ts * topFrac;
              const dstBase = ts * baseFrac;
              // Rock-solid finial & crossbar (0..0.20)
              ctx.drawImage(sharpBanner, 0, 0, sharpBanner.width, srcTop, propDrawX, propDrawY, ts, dstTop);
              // Gentle fluttering crimson cloth (0.20..0.72)
              ctx.drawImage(
                sharpBanner,
                0,
                srcTop,
                sharpBanner.width,
                srcBase - srcTop,
                propDrawX + sway,
                propDrawY + dstTop,
                ts,
                dstBase - dstTop
              );
              // Rock-solid carved limestone pedestal (0.72..1.0)
              ctx.drawImage(
                sharpBanner,
                0,
                srcBase,
                sharpBanner.width,
                sharpBanner.height - srcBase,
                propDrawX,
                propDrawY + dstBase,
                ts,
                ts - dstBase
              );
            } else if (isProportionalProp) {
              const mult = prop.scaleTiles ?? 1;
              const drawW = (img.width / 32) * ts * mult;
              const drawH = (img.height / 32) * ts * mult;
              const metrics = getSpriteGroundMetrics(img);
              const groundY = (prop.y + 0.94) * ts;
              const drawX = (prop.x + 0.5) * ts - drawW / 2;
              const drawY = groundY - metrics.bottomFrac * drawH;
              const baseHalfW = Math.max(ts * 0.2, drawW * metrics.baseHalfWFrac);
              const sharpProp = this.sharp(img);
              if (prop.kind === 'ruin_arch') {
                // Separate twin pillar shadows so the open archway center stays clean & inviting!
                this.drawGroundedContactShadow(ctx, drawX + drawW * 0.2, groundY, ts * 0.24);
                this.drawGroundedContactShadow(ctx, drawX + drawW * 0.8, groundY, ts * 0.24);
              } else if (prop.kind !== 'shipwreck_hull') {
                this.drawGroundedContactShadow(ctx, (prop.x + 0.5) * ts, groundY, baseHalfW);
              }
              if (flipProp) {
                ctx.save();
                ctx.translate(drawX + drawW, drawY);
                ctx.scale(-1, 1);
                ctx.drawImage(sharpProp, 0, 0, drawW, drawH);
                ctx.restore();
              } else {
                ctx.drawImage(sharpProp, drawX, drawY, drawW, drawH);
              }
              if (prop.kind === 'waymarker' || prop.kind === 'fallen_log') {
                const underTile = this.getTileAt(prop.x + 0.5, prop.y + 0.9);
                this.drawGroundEmbeddingDetail(
                  ctx,
                  (prop.x + 0.5) * ts,
                  groundY,
                  baseHalfW,
                  underTile,
                  prop.x * 11 + prop.y * 19
                );
              }
              // Crisp compact golden lantern-glass halo in daytime; lush warm amber bloom after sunset & indoors!
              if (prop.kind === 'street_lamp') {
                const isLitNight = this.map?.isInterior || dayNightNightWeight > 0.1;
                const lampGlowStrength = this.map?.isInterior
                  ? 0.68
                  : Math.min(0.95, 0.34 + Math.max(0, dayNightNightWeight - 0.08) * 0.72);
                const headHalo = this.getGlowSprite('street_lamp_head', [
                  [0, 'rgba(255, 244, 196, 0.48)'],
                  [0.42, 'rgba(249, 178, 72, 0.20)'],
                  [0.78, 'rgba(235, 136, 44, 0.05)'],
                  [1, 'rgba(235, 136, 44, 0)']
                ]);
                const lx = (prop.x + 0.5) * ts;
                const ly = drawY + drawH * 0.21;
                const flick = 0.94 + 0.06 * Math.sin(now / 240 + prop.x * 2.3 + prop.y);
                const haloR = ts * (isLitNight ? 0.64 : 0.42) * flick;
                this.deferredAdditiveHalos.push({
                  sprite: headHalo,
                  wx: lx,
                  wy: ly,
                  radius: haloR,
                  alpha: lampGlowStrength
                });
                // Subtle crisp 16-bit glass catchlight twinkle on the lantern pane
                const twinkle = Math.sin(now / 520 + prop.x * 2.1 + prop.y) > 0.25;
                if (twinkle) {
                  const pxU = Math.max(1, Math.round(ts / 32));
                  ctx.fillStyle = 'rgba(255, 253, 232, 0.72)';
                  ctx.fillRect(Math.round(lx - pxU * 1.5), Math.round(ly - pxU), pxU, pxU);
                }
              }
            } else if (isGroundedProp) {
              const underTile = this.getTileAt(prop.x + 0.5, prop.y + 0.9);
              let resolvedImg = img;
              if (prop.kind === 'rock') {
                const rockPool = underTile === 'sand' ? sceneryAtlas.coastalRocks : sceneryAtlas.meadowRocks;
                if (rockPool && rockPool.length > 0) {
                  resolvedImg = rockPool[(kindOffset + standingKindIdx) % rockPool.length];
                }
              }
              const metrics = getSpriteGroundMetrics(resolvedImg);
              const groundY = (prop.y + 0.94) * ts;
              propDrawY = groundY - metrics.bottomFrac * ts;
              const baseHalfW = ts * metrics.baseHalfWFrac;
              const sharpResolved = this.sharp(resolvedImg);
              this.drawGroundedContactShadow(ctx, (prop.x + 0.5) * ts, groundY, baseHalfW);
              if (flipProp) {
                ctx.save();
                ctx.translate(propDrawX + ts, propDrawY);
                ctx.scale(-1, 1);
                ctx.drawImage(sharpResolved, 0, 0, ts, ts);
                ctx.restore();
              } else {
                ctx.drawImage(sharpResolved, propDrawX, propDrawY, ts, ts);
              }
              if (prop.kind === 'rock' || prop.kind === 'stump' || prop.kind === 'brazier') {
                this.drawGroundEmbeddingDetail(ctx, (prop.x + 0.5) * ts, groundY, baseHalfW, underTile, prop.x * 9 + prop.y * 17);
              }
              if (prop.kind === 'brazier') {
                // Crisp rising golden-orange pixel embers drifting from the brazier flame
                ctx.save();
                for (let e = 0; e < 2; e++) {
                  const seed = prop.x * 13.7 + prop.y * 7.3 + e * 0.5;
                  const cycle = ((now / 1350 + seed) % 1 + 1) % 1;
                  const ex = Math.round((prop.x + 0.5) * ts + Math.sin(cycle * Math.PI * 2 + seed) * (ts * 0.12));
                  const ey = Math.round(propDrawY + ts * 0.22 - cycle * ts * 0.52);
                  ctx.globalAlpha = Math.sin(cycle * Math.PI) * 0.85;
                  ctx.fillStyle = e === 0 ? '#fde047' : '#fb923c';
                  ctx.fillRect(ex, ey, 2, 2);
                }
                ctx.restore();
              }
            } else {
              ctx.drawImage(this.sharp(img), propDrawX, propDrawY, ts, ts);
            }

            // Living moving machinery overlays on Forge Grindstones & Quench Troughs!
            if (prop.kind === 'grindstone') {
              this.drawGrindstoneMotion(ctx, propDrawX + ts * 0.5, propDrawY + ts * 0.42, ts, now, prop.x * 3.1, false);
            } else if (prop.kind === 'quench_trough') {
              this.drawQuenchSteamMotion(ctx, propDrawX + ts * 0.5, propDrawY + ts * 0.28, ts, now, prop.x * 2.3);
            }
          }
        });
      }
    }

    // Tiny tappable biome-themed roadside signposts beside zone portals + doorway labels for enterable houses & moored boat
    const signpostTheme = getZoneSignpostTheme(this.map);
    const doorEnterIcon = getPixelIconCanvas('door_enter');
    const boatSailIcon = getPixelIconCanvas('sail');
    for (const portal of this.snapshot.portals) {
      if (portal.style === 'boat') {
        const readyToSail = !this.self?.tutorial || this.self.tutorial.step === 'depart' || this.self.tutorial.completed;
        const cx = 30.25 * ts;
        const labelY = 16.35 * ts;
        labelDraws.push(() => {
          ctx.save();
          ctx.globalAlpha = readyToSail ? 0.98 : 0.78;
          this.drawWorldLabel(
            ctx,
            readyToSail ? 'Board Ship → Mirrorlake' : 'Mainland Caravel',
            cx,
            labelY,
            readyToSail ? '#fde047' : '#e2d7be',
            boatSailIcon
          );
          ctx.restore();
        });
        continue;
      }
      if (portal.style === 'door') {
        const r = getPortalRect(portal);
        const isInteriorExit = Boolean(this.map.isInterior);
        if (isInteriorExit) {
          const cx = ((r.minX + r.maxX) / 2) * ts;
          const labelY = r.minY * ts - 4;
          labelDraws.push(() => {
            ctx.save();
            ctx.globalAlpha = 0.96;
            this.drawWorldLabel(ctx, portal.label, cx, labelY, '#fef08a', doorEnterIcon);
            ctx.restore();
          });
          continue;
        }
        // Outdoor building doorway: NO floating text! Only a bobbing quest badge when an indoor NPC has a quest,
        // plus a tiny tappable building-themed signpost planted beside the doorway.
        let indoorQuestDetail: NpcQuestMarkerDetail | null = null;
        if (this.self) {
          const interiorMeta = ZONE_METADATA[portal.targetZoneId];
          if (interiorMeta) {
            for (const indoorNpc of interiorMeta.npcs) {
              const detail = getNpcQuestMarkerDetail(this.self, indoorNpc.id);
              if (!detail || detail.kind === 'progress') continue;
              if (
                !indoorQuestDetail ||
                (detail.storyLine === 'main' && indoorQuestDetail.storyLine !== 'main') ||
                (detail.storyLine === indoorQuestDetail.storyLine &&
                  detail.kind === 'turnin' &&
                  indoorQuestDetail.kind !== 'turnin')
              ) {
                indoorQuestDetail = detail;
              }
            }
          }
        }
        if (indoorQuestDetail) {
          const cx = ((r.minX + r.maxX) / 2) * ts;
          const qBaseY = r.minY * ts - ts * 0.45;
          const badgeDetail = indoorQuestDetail;
          labelDraws.push(() => {
            const bob = Math.sin(now / 260) * 3;
            this.drawQuestMarkerBadge(ctx, cx, qBaseY + bob, badgeDetail, now, false);
          });
        }
        const sp = getPortalSignpostPos(this.map, portal);
        const isSelected = this.selectedSignpostPortalId === portal.id;
        const spDist = Math.hypot(selfPos.x + 0.5 - sp.x, selfPos.y + 0.5 - sp.y);
        yItems.push({
          sortY: sp.y * ts,
          draw: () => {
            this.drawBuildingSignpost(ctx, sp.x * ts, sp.y * ts, ts, portal, isSelected, spDist, now);
          }
        });
        if (this.showProximitySigns && spDist <= 3.35) {
          const proxAlpha = Math.max(0, Math.min(1, (3.35 - spDist) / 1.05));
          labelDraws.push(() => {
            this.drawProximitySignTooltip(ctx, sp.x * ts, sp.y * ts - ts * 0.62, portal, proxAlpha, true);
          });
        }
        continue;
      }
      if (portal.style === 'lair') {
        const r = getPortalRect(portal);
        const cx = ((r.minX + r.maxX) / 2) * ts;
        if (this.map.isInterior) {
          const labelY = r.minY * ts - 4;
          labelDraws.push(() => {
            ctx.save();
            ctx.globalAlpha = 0.96;
            this.drawWorldLabel(ctx, portal.label, cx, labelY, '#bae6fd', doorEnterIcon);
            ctx.restore();
          });
          continue;
        }
        const isHovered = this.hoveredPortalId === portal.id;
        const distTiles = Math.hypot(
          selfPos.x + 0.5 - (r.minX + r.maxX) * 0.5,
          selfPos.y + 0.5 - (r.minY + r.maxY) * 0.5
        );
        yItems.push({
          sortY: (r.maxY - 0.08) * ts,
          draw: () => {
            this.drawLairEntrance(ctx, portal, r, ts, now, isHovered);
          }
        });
        const labelAlpha = computeResourceLabelAlpha({
          distTiles: Math.max(0, distTiles - 0.8),
          isHovered,
          isInteracting: false,
          isHidden: false
        });
        if (labelAlpha > 0.03) {
          const labelColor =
            portal.targetZoneId === 'lair_slime_crack'
              ? '#86efac'
              : portal.targetZoneId === 'lair_blight_burrow'
                ? '#d8b4fe'
                : portal.targetZoneId === 'lair_spider_hollow'
                  ? '#cbd5e1'
                  : '#fde68a';
          const labelY = (r.minY - 0.62) * ts;
          labelDraws.push(() => {
            ctx.save();
            ctx.globalAlpha = labelAlpha;
            this.drawWorldLabel(ctx, portal.label, cx, labelY, labelColor, doorEnterIcon);
            ctx.restore();
          });
        }
        continue;
      }
      if (portal.style === 'orb') {
        const isQuestLocked =
          Boolean(portal.requiredQuestUnlock) && !hasQuestUnlock(this.self, portal.requiredQuestUnlock!);
        const isLocked = isQuestLocked || Boolean(portal.locked);
        const r = getPortalRect(portal);
        const cx = ((r.minX + r.maxX) / 2) * ts;
        const labelY = r.minY * ts - ts * 0.12;
        labelDraws.push(() => {
          this.drawWorldLabel(
            ctx,
            isLocked ? 'Sealed North Gate' : portal.label,
            cx,
            labelY,
            isLocked ? '#fca5a5' : '#fde047',
            isLocked ? null : getPixelIconCanvas('sparkle')
          );
        });
        continue;
      }
      const sp = getPortalSignpostPos(this.map, portal);
      const isQuestLocked =
        Boolean(portal.requiredQuestUnlock) && !hasQuestUnlock(this.self, portal.requiredQuestUnlock!);
      const isLocked = isQuestLocked || Boolean(portal.locked);
      const isSelected = this.selectedSignpostPortalId === portal.id;
      const dist = Math.hypot(selfPos.x + 0.5 - sp.x, selfPos.y + 0.5 - sp.y);
      yItems.push({
        sortY: sp.y * ts,
        draw: () => {
          this.drawPortalSignpost(
            ctx,
            sp.x * ts,
            sp.y * ts,
            ts,
            sp.direction,
            signpostTheme,
            portal,
            isLocked,
            isSelected,
            dist,
            now
          );
        }
      });
      if (this.showProximitySigns && dist <= 3.65) {
        const proxAlpha = Math.max(0, Math.min(1, (3.65 - dist) / 1.15));
        labelDraws.push(() => {
          this.drawProximitySignTooltip(ctx, sp.x * ts, sp.y * ts - ts * 0.68, portal, proxAlpha, false, isLocked);
        });
      }
    }

    // PQ Obelisks, Rune Plates & Fractured Belfry Interactive Mechanisms
    const runeLabels = ['Sun', 'Moon', 'Star'];
    const runeIconKeys: PixelIconKey[] = ['sun', 'moon', 'star'];
    const runeAuraColors = ['#fbbf24', '#93c5fd', '#c084fc'];
    const activeCaptain = this.snapshot.monsters.find((m) => m.templateId === 'brass_automaton_captain' && m.hp > 0);
    for (const ob of this.snapshot.obelisks) {
      const cx = (ob.x + 0.5) * ts;
      const cy = (ob.y + 0.5) * ts;
      const kind = ob.kind;

      if (kind === 'reliquary') {
        const opened = ob.activated;
        const wasMimic = ob.stateTag === 'wrong';
        yItems.push({
          sortY: (ob.y + 0.92) * ts,
          draw: () => {
            ctx.save();
            const bw = ts * 0.64;
            const bh = ts * 0.42;
            const bx = cx - bw / 2;
            const by = cy - bh * 0.1;
            this.drawGroundedContactShadow(ctx, cx, by + bh, bw * 0.52);
            if (!opened) {
              const pulse = 0.42 + 0.35 * Math.sin(now / 260 + ob.x);
              ctx.strokeStyle = `rgba(250, 204, 21, ${pulse.toFixed(3)})`;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.ellipse(cx, by + bh - 1, ts * 0.44, ts * 0.2, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.fillStyle = opened ? (wasMimic ? '#3b1c4a' : '#3a2d24') : '#5b3a24';
            ctx.fillRect(bx, by, bw, bh);
            ctx.fillStyle = opened ? (wasMimic ? '#581c87' : '#2c221b') : '#784c2e';
            ctx.fillRect(bx - 1, opened ? by - bh * 0.45 : by - bh * 0.3, bw + 2, bh * 0.34);
            ctx.fillStyle = opened ? '#64748b' : '#f59e0b';
            ctx.fillRect(bx + 4, by - bh * 0.26, 3, bh + bh * 0.26);
            ctx.fillRect(bx + bw - 7, by - bh * 0.26, 3, bh + bh * 0.26);
            if (!opened) {
              ctx.fillStyle = '#fde047';
              ctx.fillRect(cx - 3, by - 2, 6, 7);
            }
            ctx.strokeStyle = '#140f0c';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(bx, by, bw, bh);
            ctx.restore();
          }
        });
        labelDraws.push(() => {
          this.drawWorldLabel(
            ctx,
            opened ? (wasMimic ? 'Mimic Trap!' : 'Opened ✓') : `${ob.label} (Tap)`,
            cx,
            ob.y * ts - ts * 0.12,
            opened ? (wasMimic ? '#d8b4fe' : '#94a3b8') : '#fde047'
          );
        });
        continue;
      }

      if (kind === 'pylon') {
        const shattered = ob.activated;
        yItems.push({
          sortY: (ob.y + 0.94) * ts,
          draw: () => {
            ctx.save();
            const groundY = Math.round(cy + ts * 0.38);
            this.drawGroundedContactShadow(ctx, cx, groundY, ts * 0.28);
            // Energy tether beam linking standing Aegis Pylon to the Brass Automaton Captain!
            if (!shattered && activeCaptain) {
              const capPos = this.smoothPos.get(activeCaptain.id) ?? { x: activeCaptain.x, y: activeCaptain.y };
              const tx = (capPos.x + 0.5) * ts;
              const ty = (capPos.y + 0.35) * ts;
              const pulse = 0.55 + 0.35 * Math.sin(now / 160 + ob.x);
              ctx.strokeStyle = `rgba(56, 189, 248, ${(0.72 * pulse).toFixed(3)})`;
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.moveTo(cx, cy - ts * 0.35);
              ctx.lineTo(tx, ty);
              ctx.stroke();
              ctx.strokeStyle = `rgba(224, 242, 254, ${(0.95 * pulse).toFixed(3)})`;
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(cx, cy - ts * 0.35);
              ctx.lineTo(tx, ty);
              ctx.stroke();
            }
            // Brass & slate pedestal
            ctx.fillStyle = shattered ? '#334155' : '#78350f';
            ctx.fillRect(cx - ts * 0.26, cy + ts * 0.1, ts * 0.52, ts * 0.28);
            ctx.fillStyle = shattered ? '#475569' : '#b45309';
            ctx.fillRect(cx - ts * 0.16, cy - ts * 0.22, ts * 0.32, ts * 0.36);
            ctx.strokeStyle = '#111827';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(cx - ts * 0.26, cy + ts * 0.1, ts * 0.52, ts * 0.28);
            if (!shattered) {
              const bob = Math.sin(now / 210 + ob.x) * 3.5;
              ctx.fillStyle = '#0ea5e9';
              ctx.beginPath();
              ctx.moveTo(cx, cy - ts * 0.64 + bob);
              ctx.lineTo(cx + ts * 0.16, cy - ts * 0.38 + bob);
              ctx.lineTo(cx, cy - ts * 0.14 + bob);
              ctx.lineTo(cx - ts * 0.16, cy - ts * 0.38 + bob);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = '#e0f2fe';
              ctx.beginPath();
              ctx.arc(cx, cy - ts * 0.38 + bob, ts * 0.06, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
        });
        labelDraws.push(() => {
          this.drawWorldLabel(
            ctx,
            shattered ? `${ob.label} Shattered` : `${ob.label} (Tap to Shatter!)`,
            cx,
            ob.y * ts - ts * 0.32,
            shattered ? '#94a3b8' : '#38bdf8'
          );
        });
        continue;
      }

      if (kind === 'lantern') {
        const lit = ob.activated || ob.stateTag === 'lit';
        yItems.push({
          sortY: (ob.y + 0.92) * ts,
          draw: () => {
            ctx.save();
            const groundY = Math.round(cy + ts * 0.36);
            this.drawGroundedContactShadow(ctx, cx, groundY, ts * 0.24);
            if (lit) {
              const glowR = ts * 1.15;
              const glowSprite = this.getGlowSprite('lantern_lit_brazier', [
                [0, 'rgba(254, 240, 138, 0.55)'],
                [0.5, 'rgba(251, 146, 60, 0.22)'],
                [1, 'rgba(251, 146, 60, 0)']
              ]);
              ctx.drawImage(glowSprite, cx - glowR, cy - ts * 0.15 - glowR, glowR * 2, glowR * 2);
            } else {
              const pulse = 0.4 + 0.35 * Math.sin(now / 280 + ob.x);
              ctx.strokeStyle = `rgba(251, 191, 36, ${pulse.toFixed(3)})`;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.ellipse(cx, groundY - 2, ts * 0.38, ts * 0.18, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            // Iron brazier tripod & bowl
            ctx.fillStyle = '#334155';
            ctx.fillRect(cx - ts * 0.08, cy, ts * 0.16, ts * 0.36);
            ctx.fillStyle = '#78350f';
            ctx.fillRect(cx - ts * 0.24, cy - ts * 0.12, ts * 0.48, ts * 0.18);
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 1.4;
            ctx.strokeRect(cx - ts * 0.24, cy - ts * 0.12, ts * 0.48, ts * 0.18);
            if (lit) {
              const flick = Math.sin(now / 95 + ob.x * 3) * 2.5;
              ctx.fillStyle = '#f97316';
              ctx.beginPath();
              ctx.moveTo(cx, cy - ts * 0.52 + flick);
              ctx.lineTo(cx + ts * 0.16, cy - ts * 0.12);
              ctx.lineTo(cx - ts * 0.16, cy - ts * 0.12);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = '#fef08a';
              ctx.beginPath();
              ctx.moveTo(cx, cy - ts * 0.36 + flick * 0.6);
              ctx.lineTo(cx + ts * 0.08, cy - ts * 0.12);
              ctx.lineTo(cx - ts * 0.08, cy - ts * 0.12);
              ctx.closePath();
              ctx.fill();
            }
            ctx.restore();
          }
        });
        labelDraws.push(() => {
          this.drawWorldLabel(
            ctx,
            lit ? `${ob.label} Lit ✓` : `${ob.label} (Tap to Ignite)`,
            cx,
            ob.y * ts - ts * 0.22,
            lit ? '#fde047' : '#fbbf24'
          );
        });
        continue;
      }

      if (kind === 'weight_plate') {
        const tag = ob.stateTag ?? 'idle';
        const isCorrect = tag === 'correct';
        const isOccupied = tag === 'occupied';
        const isLockedWeight = tag === 'locked_weight';
        yItems.push({
          // Draw flush on floor UNDER standing players!
          sortY: (ob.y - 0.15) * ts,
          draw: () => {
            ctx.save();
            const r = ts * 0.46;
            const ringColor = isCorrect
              ? '#fde047'
              : isOccupied
                ? '#38bdf8'
                : isLockedWeight
                  ? '#f59e0b'
                  : '#78716c';
            const fillColor = isCorrect
              ? '#713f12'
              : isOccupied
                ? '#0c4a6e'
                : isLockedWeight
                  ? '#78350f'
                  : '#292524';
            ctx.fillStyle = fillColor;
            ctx.beginPath();
            ctx.ellipse(cx, cy + ts * 0.08, r, r * 0.78, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = ringColor;
            ctx.lineWidth = isOccupied || isCorrect || isLockedWeight ? 3 : 2;
            ctx.stroke();

            if (isOccupied || isCorrect || isLockedWeight) {
              const pulse = 0.45 + 0.35 * Math.sin(now / 220 + ob.x);
              ctx.strokeStyle = ringColor;
              ctx.globalAlpha = pulse;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.ellipse(cx, cy + ts * 0.08, r * 1.18, r * 0.92, 0, 0, Math.PI * 2);
              ctx.stroke();
              ctx.globalAlpha = 1;
            }
            if (isLockedWeight) {
              // Seated Brass Counterweight cylinder on the plate
              ctx.fillStyle = '#b45309';
              ctx.fillRect(cx - ts * 0.18, cy - ts * 0.12, ts * 0.36, ts * 0.24);
              ctx.fillStyle = '#fbbf24';
              ctx.beginPath();
              ctx.ellipse(cx, cy - ts * 0.12, ts * 0.18, ts * 0.08, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#1c1917';
              ctx.lineWidth = 1.4;
              ctx.strokeRect(cx - ts * 0.18, cy - ts * 0.12, ts * 0.36, ts * 0.24);
            }
            // Crisp Roman numeral badge centered on the plate
            ctx.fillStyle = isCorrect ? '#fef9c3' : isOccupied ? '#e0f2fe' : '#fde68a';
            ctx.font = `bold ${Math.max(12, Math.round(ts * 0.34))}px monospace`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(ob.badge ?? '?', cx, cy + ts * 0.1);
            ctx.restore();
          }
        });
        labelDraws.push(() => {
          const stateText = isCorrect
            ? `${ob.label} ✓`
            : isOccupied
              ? `${ob.label} [ACTIVE]`
              : isLockedWeight
                ? `${ob.label} [WEIGHT]`
                : ob.label;
          this.drawWorldLabel(
            ctx,
            stateText,
            cx,
            ob.y * ts - ts * 0.14,
            isCorrect ? '#fde047' : isOccupied ? '#38bdf8' : isLockedWeight ? '#fbbf24' : '#cbd5e1'
          );
        });
        continue;
      }

      if (kind === 'arbiter') {
        const solved = ob.activated || ob.stateTag === 'correct';
        yItems.push({
          sortY: (ob.y + 0.94) * ts,
          draw: () => {
            ctx.save();
            const groundY = Math.round(cy + ts * 0.38);
            this.drawGroundedContactShadow(ctx, cx, groundY, ts * 0.32);
            // Pedestal
            ctx.fillStyle = '#44403c';
            ctx.fillRect(cx - ts * 0.28, cy + ts * 0.12, ts * 0.56, ts * 0.26);
            ctx.fillStyle = '#b45309';
            ctx.fillRect(cx - ts * 0.14, cy - ts * 0.16, ts * 0.28, ts * 0.3);
            // Rotating golden astrolabe armillary rings
            const spin = now * 0.0022;
            const orbY = cy - ts * 0.34;
            ctx.strokeStyle = solved ? '#4ade80' : '#facc15';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.ellipse(cx, orbY, ts * 0.32, ts * 0.32, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = solved ? '#bbf7d0' : '#38bdf8';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.ellipse(cx, orbY, ts * 0.32, ts * 0.14, spin, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = solved ? '#4ade80' : '#fef08a';
            ctx.beginPath();
            ctx.arc(cx, orbY, ts * 0.1, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        });
        labelDraws.push(() => {
          this.drawWorldLabel(
            ctx,
            solved ? 'Harmony Verified ✓' : 'Astrolabe Arbiter (Tap to Check!)',
            cx,
            ob.y * ts - ts * 0.38,
            solved ? '#4ade80' : '#fde047',
            solved ? null : getPixelIconCanvas('sparkle')
          );
        });
        continue;
      }

      if (kind === 'star_tile') {
        const tag = ob.stateTag ?? 'idle';
        const isCorrect = tag === 'correct';
        const isWrong = tag === 'wrong';
        yItems.push({
          sortY: (ob.y - 0.15) * ts,
          draw: () => {
            ctx.save();
            const r = ts * 0.44;
            ctx.fillStyle = isCorrect ? '#854d0e' : isWrong ? '#450a0a' : '#1e1b4b';
            ctx.beginPath();
            ctx.ellipse(cx, cy + ts * 0.06, r, r * 0.78, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = isCorrect ? '#fde047' : isWrong ? '#ef4444' : '#818cf8';
            ctx.lineWidth = isCorrect ? 3 : 2;
            ctx.stroke();
            if (isCorrect) {
              const pulse = 0.55 + 0.35 * Math.sin(now / 240 + ob.x);
              ctx.strokeStyle = `rgba(254, 240, 138, ${pulse.toFixed(3)})`;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.ellipse(cx, cy + ts * 0.06, r * 1.18, r * 0.92, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.fillStyle = isCorrect ? '#fef9c3' : isWrong ? '#fca5a5' : '#e0e7ff';
            ctx.font = `bold ${Math.max(12, Math.round(ts * 0.36))}px monospace`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(isWrong ? '✕' : (ob.badge ?? '?'), cx, cy + ts * 0.08);
            ctx.restore();
          }
        });
        continue;
      }

      if (kind === 'chime') {
        const rung = ob.activated;
        yItems.push({
          sortY: (ob.y + 0.94) * ts,
          draw: () => {
            ctx.save();
            const groundY = Math.round(cy + ts * 0.38);
            this.drawGroundedContactShadow(ctx, cx, groundY, ts * 0.26);
            // Wooden & brass bell gantry
            ctx.fillStyle = '#5c3a21';
            ctx.fillRect(cx - ts * 0.3, cy - ts * 0.46, ts * 0.08, ts * 0.84);
            ctx.fillRect(cx + ts * 0.22, cy - ts * 0.46, ts * 0.08, ts * 0.84);
            ctx.fillRect(cx - ts * 0.34, cy - ts * 0.5, ts * 0.68, ts * 0.1);
            // Hanging bronze bell
            const swing = rung ? Math.sin(now / 90) * 3 : 0;
            ctx.fillStyle = rung ? '#facc15' : '#b45309';
            ctx.beginPath();
            ctx.moveTo(cx + swing, cy - ts * 0.38);
            ctx.lineTo(cx + ts * 0.18 + swing, cy + ts * 0.08);
            ctx.lineTo(cx - ts * 0.18 + swing, cy + ts * 0.08);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#1c140e';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            if (rung) {
              const pulse = 0.45 + 0.35 * Math.sin(now / 150);
              ctx.strokeStyle = `rgba(253, 224, 71, ${pulse.toFixed(3)})`;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(cx, cy - ts * 0.1, ts * 0.44, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.fillStyle = rung ? '#1c1917' : '#fef3c7';
            ctx.font = `bold ${Math.max(10, Math.round(ts * 0.26))}px monospace`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(ob.badge ?? '', cx + swing, cy - ts * 0.08);
            ctx.restore();
          }
        });
        labelDraws.push(() => {
          this.drawWorldLabel(
            ctx,
            rung ? `${ob.label} Resonating ✓` : `${ob.label} (Tap)`,
            cx,
            ob.y * ts - ts * 0.34,
            rung ? '#fde047' : '#fbbf24'
          );
        });
        continue;
      }

      const img = this.atlas.objects.get(ob.activated ? 'obelisk_on' : 'obelisk_off');
      const hasRune = typeof ob.runeIndex === 'number';
      const runeColor = hasRune ? runeAuraColors[(ob.runeIndex ?? 0) % 3] : '#6fe6ff';
      yItems.push({
        sortY: (ob.y + 0.95) * ts,
        draw: () => {
          const groundY = Math.round((ob.y + 0.94) * ts);
          const metrics = img ? getSpriteGroundMetrics(img) : { bottomFrac: 0.94, baseHalfWFrac: 0.34 };
          const baseHalfW = Math.round(ts * metrics.baseHalfWFrac);
          this.drawGroundedContactShadow(ctx, (ob.x + 0.5) * ts, groundY, baseHalfW);
          if (img) {
            const drawY = Math.round(groundY - metrics.bottomFrac * ts);
            ctx.drawImage(img, Math.round(ob.x * ts), drawY, ts, ts);
          }
          if (!ob.activated) {
            const pulse = 0.4 + 0.4 * Math.sin(now / 280);
            ctx.save();
            ctx.globalAlpha = pulse;
            ctx.strokeStyle = runeColor;
            ctx.lineWidth = hasRune ? 2.5 : 2;
            ctx.beginPath();
            ctx.arc((ob.x + 0.5) * ts, (ob.y + 0.5) * ts, ts * 0.42, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }
      });
      labelDraws.push(() => {
        const label = ob.activated
          ? `${ob.label} ✓`
          : hasRune
            ? `${ob.label}: ${runeLabels[(ob.runeIndex ?? 0) % 3]} (Tap)`
            : `${ob.label} (Tap)`;
        const icon = !ob.activated && hasRune ? getPixelIconCanvas(runeIconKeys[(ob.runeIndex ?? 0) % 3]) : null;
        this.drawWorldLabel(
          ctx,
          label,
          (ob.x + 0.5) * ts,
          ob.y * ts - ts * 0.16,
          ob.activated ? '#6fe6ff' : hasRune ? runeColor : '#e5be6a',
          icon
        );
      });
    }

    // 45s PQ Bonus Treasure Room Golden Chests
    for (const chest of this.snapshot.pqBonusChests ?? []) {
      const cx = (chest.x + 0.5) * ts;
      const cy = (chest.y + 0.5) * ts;
      yItems.push({
        sortY: (chest.y + 0.94) * ts,
        draw: () => {
          ctx.save();
          const bw = ts * 0.58;
          const bh = ts * 0.36;
          const bx = cx - bw / 2;
          const by = cy - bh * 0.1;
          const groundY = Math.round(by + bh);
          this.drawGroundedContactShadow(ctx, cx, groundY, bw * 0.52);
          if (!chest.opened) {
            const pulse = 0.45 + 0.35 * Math.sin(now / 220 + chest.x);
            ctx.strokeStyle = `rgba(250, 204, 21, ${pulse})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(cx, groundY - 1, ts * 0.44, ts * 0.2, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          // Oak & gold-banded treasure chest body
          ctx.fillStyle = chest.opened ? '#4b3624' : '#7c4a1d';
          ctx.fillRect(bx, by, bw, bh);
          // Lid
          ctx.fillStyle = chest.opened ? '#362619' : '#9a5b25';
          ctx.fillRect(bx - 1, chest.opened ? by - bh * 0.42 : by - bh * 0.32, bw + 2, bh * 0.36);
          // Gold trim bands & latch
          ctx.fillStyle = chest.opened ? '#786232' : '#facc15';
          ctx.fillRect(bx + 3, by - (chest.opened ? bh * 0.4 : bh * 0.3), 3, bh + bh * 0.3);
          ctx.fillRect(bx + bw - 6, by - (chest.opened ? bh * 0.4 : bh * 0.3), 3, bh + bh * 0.3);
          if (!chest.opened) {
            ctx.fillRect(cx - 3, by - 2, 6, 7);
            ctx.fillStyle = '#fef9c3';
            ctx.fillRect(cx - 1, by, 2, 3);
          }
          ctx.strokeStyle = '#1c140e';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(bx, by, bw, bh);
          ctx.restore();
        }
      });
      labelDraws.push(() => {
        this.drawWorldLabel(
          ctx,
          chest.opened ? 'Opened ✓' : 'Bonus Chest (Tap)',
          cx,
          chest.y * ts - ts * 0.14,
          chest.opened ? '#94a3b8' : '#fde047',
          chest.opened ? null : getPixelIconCanvas('sparkle')
        );
      });
    }

    // Procedural Rift Dungeon Shrines (Frenzy, Fortune, Aegis)
    for (const shrine of this.snapshot.shrines ?? []) {
      const cx = (shrine.x + 0.5) * ts;
      const cy = (shrine.y + 0.5) * ts;
      const mainColor =
        shrine.kind === 'shrine_frenzy'
          ? '#f97316'
          : shrine.kind === 'shrine_fortune'
            ? '#facc15'
            : '#38bdf8';
      const shortName =
        shrine.kind === 'shrine_frenzy'
          ? 'Frenzy Shrine'
          : shrine.kind === 'shrine_fortune'
            ? 'Fortune Shrine'
            : 'Aegis Shrine';
      yItems.push({
        sortY: (shrine.y + 0.94) * ts,
        draw: () => {
          ctx.save();
          const groundY = Math.round(cy + ts * 0.38);
          this.drawGroundedContactShadow(ctx, cx, groundY, ts * 0.26);

          if (!shrine.used) {
            const pulse = 0.45 + 0.35 * Math.sin(now / 260 + shrine.x);
            // Ground radiant rune ring
            ctx.strokeStyle = mainColor;
            ctx.globalAlpha = pulse;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.ellipse(cx, (shrine.y + 0.86) * ts, ts * 0.44, ts * 0.22, 0, 0, Math.PI * 2);
            ctx.stroke();

            // Vertical aura pillar glow
            const grad = ctx.createLinearGradient(cx, cy - ts * 0.8, cx, cy + ts * 0.4);
            grad.addColorStop(0, 'rgba(255,255,255,0)');
            grad.addColorStop(0.5, `${mainColor}44`);
            grad.addColorStop(1, `${mainColor}11`);
            ctx.globalAlpha = 0.85;
            ctx.fillStyle = grad;
            ctx.fillRect(cx - ts * 0.22, cy - ts * 0.72, ts * 0.44, ts * 1.15);
            ctx.globalAlpha = 1;
          }

          // Stone pedestal base & pillar
          ctx.fillStyle = shrine.used ? '#3b3740' : '#575060';
          ctx.fillRect(cx - ts * 0.24, cy + ts * 0.14, ts * 0.48, ts * 0.24);
          ctx.fillStyle = shrine.used ? '#4c4752' : '#736a7e';
          ctx.fillRect(cx - ts * 0.14, cy - ts * 0.22, ts * 0.28, ts * 0.4);
          ctx.strokeStyle = '#18141c';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(cx - ts * 0.24, cy + ts * 0.14, ts * 0.48, ts * 0.24);
          ctx.strokeRect(cx - ts * 0.14, cy - ts * 0.22, ts * 0.28, ts * 0.4);

          // Floating crystalline shrine core
          const bob = shrine.used ? 0 : Math.sin(now / 240 + shrine.y) * 3.5;
          ctx.fillStyle = shrine.used ? '#475569' : mainColor;
          ctx.beginPath();
          ctx.moveTo(cx, cy - ts * 0.56 + bob);
          ctx.lineTo(cx + ts * 0.14, cy - ts * 0.36 + bob);
          ctx.lineTo(cx, cy - ts * 0.18 + bob);
          ctx.lineTo(cx - ts * 0.14, cy - ts * 0.36 + bob);
          ctx.closePath();
          ctx.fill();
          if (!shrine.used) {
            ctx.fillStyle = 'rgba(255,255,255,0.75)';
            ctx.beginPath();
            ctx.arc(cx - ts * 0.03, cy - ts * 0.4 + bob, ts * 0.04, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      });
      labelDraws.push(() => {
        this.drawWorldLabel(
          ctx,
          shrine.used ? `${shortName} (Used)` : `${shortName} (Tap)`,
          cx,
          shrine.y * ts - ts * 0.24,
          shrine.used ? '#94a3b8' : mainColor,
          shrine.used ? null : getPixelIconCanvas('sparkle')
        );
      });
    }

    // Interactive OSRS Adventure Storytelling World Props (inspectable anytime + quest hooks!)
    for (const qProp of this.snapshot.questProps ?? []) {
      const cx = (qProp.x + 0.5) * ts;
      const cy = (qProp.y + 0.5) * ts;
      const activeGlow = qProp.activeForQuest;
      const isLit = qProp.stateTag === 'lit';
      const isRepaired = qProp.stateTag === 'repaired';
      const isOpened = qProp.stateTag === 'opened';
      yItems.push({
        sortY: (qProp.y + (qProp.visualKind === 'loose_board' ? 0.35 : 0.92)) * ts,
        draw: () => {
          ctx.save();
          if (qProp.visualKind !== 'loose_board') {
            this.drawGroundedContactShadow(ctx, cx, Math.round(cy + ts * 0.34), ts * 0.28);
          }

          if (activeGlow) {
            const pulse = 0.42 + 0.32 * Math.sin(now / 260 + qProp.x * 1.7);
            ctx.strokeStyle = '#fde047';
            ctx.globalAlpha = pulse;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(cx, cy + ts * 0.28, ts * 0.4, ts * 0.18, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }

          // Handcrafted 16-bit prop silhouette per visualKind on a crisp 24x24 tile-scaled pixel grid
          const x0 = Math.round(cx - ts * 0.42);
          const y0 = Math.round(cy - ts * 0.48);
          const w0 = Math.round(ts * 0.84);
          const h0 = Math.round(ts * 0.84);
          ctx.save();
          ctx.translate(x0, y0);
          ctx.scale(w0 / 24, h0 / 24);
          const px = (x: number, y: number, w: number, h: number, color: string) => {
            ctx.fillStyle = color;
            ctx.fillRect(x, y, w, h);
          };
          switch (qProp.visualKind) {
            case 'flour_sacks': {
              // Slumped burlap flour sacks with spilled white flour powder & green goblin hood scrap clue!
              px(2, 18, 20, 5, 'rgba(248, 244, 232, 0.85)');
              px(3, 6, 11, 15, '#2b1d12');
              px(4, 7, 9, 13, '#a6895c');
              px(5, 8, 7, 10, '#c4a678');
              px(6, 5, 5, 3, '#8c6f46'); // tied sack neck
              px(10, 10, 11, 12, '#2b1d12');
              px(11, 11, 9, 10, '#8c6f46');
              px(12, 12, 7, 7, '#b59769');
              px(9, 16, 6, 5, '#f8f4e8'); // ripped flour spill
              px(15, 18, 5, 3, '#16a34a'); // green goblin hood scrap clue!
              px(16, 18, 3, 2, '#4ade80');
              break;
            }
            case 'loose_board': {
              // Creaky lifted oak floorboard showing a dark hiding cavity underneath
              px(2, 10, 20, 11, '#1a0f08');
              px(3, 11, 18, 9, '#2b180d');
              const liftY = isOpened ? 4 : 8;
              px(1, liftY, 22, 8, '#1a1008');
              px(2, liftY + 1, 20, 6, isOpened ? '#5c3416' : '#8c5527');
              px(2, liftY + 1, 20, 2, '#b5743c');
              px(4, liftY + 3, 2, 2, '#3b2412'); // nail heads
              px(18, liftY + 3, 2, 2, '#3b2412');
              break;
            }
            case 'archive_shelf': {
              // Tall scholarly archive bookstack with brass-clasped glowing charter
              px(2, 1, 20, 22, '#1f1208');
              px(3, 2, 18, 20, '#4a2912');
              px(4, 3, 16, 17, '#754623');
              const cols = ['#991b1b', '#1d4ed8', '#15803d', '#b45309'];
              for (let r = 0; r < 3; r++) {
                px(4, 8 + r * 5, 16, 1, '#3b200d');
                for (let c = 0; c < 5; c++) {
                  px(5 + c * 3, 4 + r * 5, 2, 4, cols[(r + c) % cols.length]);
                }
              }
              px(10, 9, 5, 4, '#fef08a'); // protruding cipher page
              px(3, 20, 18, 2, '#3b200d'); // grounded plinth
              break;
            }
            case 'ledger_book': {
              // Grounded carved oak reading lectern holding an open leather-bound ledger / foundry blueprints
              px(5, 20, 14, 3, '#1f1208'); // wide solid pedestal base
              px(6, 20, 12, 2, '#5c3416');
              px(9, 12, 6, 9, '#1f1208'); // central oak column
              px(10, 12, 4, 8, '#754623');
              px(11, 12, 1, 8, '#9a6334');
              px(2, 4, 20, 10, '#1f1208'); // sloped lectern desk frame
              px(3, 5, 18, 8, '#8c5527');
              px(3, 5, 18, 2, '#b5743c');
              px(4, 6, 7, 6, '#fef3c7'); // left parchment folio
              px(13, 6, 7, 6, '#fde68a'); // right parchment folio
              px(11, 6, 2, 6, '#92400e'); // book spine
              px(5, 8, 5, 1, '#475569'); // inked text lines
              px(5, 10, 4, 1, '#64748b');
              px(14, 8, 5, 1, '#475569');
              px(14, 10, 4, 1, '#1d4ed8');
              break;
            }
            case 'hollow_stump': {
              // Ancient moss-ringed carved oak stump with dark hollow center
              px(2, 18, 20, 5, '#2b1b0e'); // spreading roots
              px(3, 8, 18, 14, '#1f130a');
              px(4, 9, 16, 12, '#4a2e16');
              px(5, 7, 14, 7, '#754c29');
              px(6, 8, 12, 5, '#9a6b3e');
              px(8, 9, 8, 4, '#1e130a'); // hollow pocket
              px(3, 15, 6, 5, '#4d7c0f'); // lush moss
              px(15, 14, 6, 5, '#65a30d');
              if (!isOpened) {
                px(10, 10, 4, 2, '#facc15'); // waxed signet glint
              }
              break;
            }
            case 'casting_mold': {
              // Grounded heavy iron foundry casting stand + glowing molten bell-clapper mold box
              px(3, 18, 4, 5, '#1e293b'); // sturdy iron left leg
              px(17, 18, 4, 5, '#1e293b'); // sturdy iron right leg
              px(2, 9, 20, 11, '#0f172a'); // heavy cast-iron frame outline
              px(3, 10, 18, 9, '#334155');
              px(4, 8, 16, 6, '#64748b'); // sand bed lip
              px(5, 9, 14, 4, '#475569');
              px(7, 10, 10, 4, '#c2410c'); // glowing bell-clapper cavity
              px(9, 11, 6, 2, '#fb923c');
              px(11, 11, 2, 2, '#fef08a');
              break;
            }
            case 'pier_bell': {
              // Timber fog-bell gallows post + bronze bell hanging over East Pier!
              px(3, 1, 6, 22, '#1f1208');
              px(4, 2, 4, 20, '#5c381a');
              px(3, 1, 17, 5, '#1f1208');
              px(4, 2, 15, 3, '#754623');
              px(10, 6, 11, 11, '#1f1208');
              px(11, 7, 9, 8, isRepaired ? '#eab308' : '#a16207');
              px(10, 13, 11, 3, isRepaired ? '#ca8a04' : '#854d0e');
              px(13, 8, 3, 5, isRepaired ? '#fef08a' : '#d97706');
              if (isRepaired) {
                // Gleaming newly bolted tempered bronze clapper!
                px(14, 16, 3, 3, '#fde047');
              }
              break;
            }
            case 'herbal_mortar': {
              // Grounded marble apothecary pedestal + mortar filled with crushed Sunleaf & wooden pestle
              px(5, 19, 14, 4, '#334155');
              px(6, 19, 12, 3, '#94a3b8');
              px(3, 10, 18, 10, '#334155');
              px(4, 11, 16, 8, '#cbd5e1');
              px(5, 9, 14, 4, '#f1f5f9');
              px(7, 9, 10, 3, '#22c55e');
              px(8, 10, 6, 2, '#86efac');
              px(13, 3, 4, 8, '#451a03');
              px(14, 4, 2, 6, '#9a5b2c');
              break;
            }
            case 'ward_brazier': {
              // Brass sanctuary ward brazier — erupts in roaring golden ward-fire when lit!
              px(5, 15, 14, 8, '#18181b');
              px(6, 15, 12, 7, '#52525b');
              px(3, 9, 18, 7, '#18181b');
              px(4, 10, 16, 5, '#a16207');
              px(5, 10, 14, 2, '#facc15');
              if (isLit) {
                const fl = Math.round(Math.sin(now / 110) * 1.5);
                px(6, 2 + fl, 12, 8, '#f97316');
                px(8, 4 + fl, 8, 6, '#fef08a');
                ctx.fillStyle = 'rgba(253, 224, 71, 0.24)';
                ctx.beginPath();
                ctx.arc(12, 9, 11, 0, Math.PI * 2);
                ctx.fill();
              } else {
                px(6, 9, 12, 3, '#27272a');
              }
              break;
            }
            case 'reliquary': {
              // Cracked silver-and-stone chapel altar reliquary box on stone plinth
              px(3, 19, 18, 4, '#1e293b');
              px(4, 19, 16, 3, '#475569');
              px(3, 9, 18, 11, '#1e293b');
              px(4, 10, 16, 9, '#64748b');
              px(5, 8, 14, 4, '#cbd5e1');
              px(9, 11, 6, 5, isOpened ? '#1e1b4b' : '#a855f7');
              px(4, 13, 16, 1, '#facc15');
              break;
            }
          }
          ctx.restore();

          // Floating subtle golden motes when this prop is an active OSRS quest objective
          if (activeGlow) {
            for (let i = 0; i < 3; i++) {
              const t = ((now / 1200) + i * 0.33) % 1;
              const sx = cx + Math.cos(i * 2.1 + now * 0.002) * ts * 0.26;
              const sy = cy + ts * 0.1 - t * ts * 0.58;
              ctx.fillStyle = '#fef08a';
              ctx.globalAlpha = Math.sin(t * Math.PI) * 0.9;
              ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
            }
            ctx.globalAlpha = 1;
          }

          ctx.restore();
        }
      });

      const distToProp = Math.hypot((this.self?.x ?? 0) - qProp.x, (this.self?.y ?? 0) - qProp.y);
      if (activeGlow || distToProp <= 4.2) {
        labelDraws.push(() => {
          this.drawWorldLabel(
            ctx,
            activeGlow ? `${qProp.name} (Inspect)` : qProp.name,
            cx,
            qProp.y * ts - ts * 0.16,
            activeGlow ? '#fde047' : '#e2e8f0',
            activeGlow ? getPixelIconCanvas('sparkle') : null
          );
        });
      }
    }

    // Skilling Resource Nodes (Fishing Spots, Campfire Hearths, and Harvestable Timber Trees)
    const serverNowForNodes = this.snapshot.serverTime + Math.min(80, Math.max(0, now - this.snapshotReceivedAt));
    const campfireFrame = Math.floor(now / 170) % 3;
    const activeMiniEvent =
      this.snapshot.miniEvent?.state === 'active' && this.snapshot.miniEvent.zoneId === this.snapshot.zoneId
        ? this.snapshot.miniEvent
        : null;
    const showFishingSpotLabels = shouldShowFishingSpotLabel({
      selfActiveSkill: this.self?.activeSkill ?? null,
      hasSelfFishingVisual: this.selfFishingVisual !== null,
      selfFishingSessionActive: this.selfFishingSessionActive
    });
    const resourceTierCount = new Map<string, number>();
    const resourceMapSeed = this.map.id.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 29);
    for (const node of this.snapshot.resourceNodes ?? []) {
      const tierBucket = `${node.kind}:${node.tierId}`;
      const resourceTierIdx = resourceTierCount.get(tierBucket) ?? 0;
      resourceTierCount.set(tierBucket, resourceTierIdx + 1);
      if (node.x < minTileX - 2 || node.x > maxTileX + 2 || node.y < minTileY - 2 || node.y > maxTileY + 2) {
        continue;
      }
      const cx = (node.x + 0.5) * ts;
      const cy = (node.y + 0.5) * ts;
      const nodeDist = Math.hypot(selfPos.x - node.x, selfPos.y - node.y);
      const nodeIsInteracting =
        this.nodeHitShake.has(node.id) || this.selfFishingVisual?.nodeId === node.id;
      const isSelfCraftingAtStation =
        Boolean(this.self?.activeSkill && this.self.skillNodeId === node.id) &&
        (node.kind === 'campfire' ||
          node.kind === 'anvil' ||
          node.kind === 'cauldron' ||
          node.kind === 'rune_altar' ||
          node.kind === 'fletching_bench' ||
          node.kind === 'crafting_bench');
      const baseLabelAlpha = computeResourceLabelAlpha({
        distTiles: nodeDist,
        isHovered: this.hoveredResourceNodeId === node.id,
        isInteracting: nodeIsInteracting,
        isHidden: (node.kind === 'fishing_spot' && !showFishingSpotLabels) || isSelfCraftingAtStation
      });
      const isTutorialStation =
        isTutorialZoneId(this.map.id) &&
        (node.kind === 'campfire' ||
          node.kind === 'anvil' ||
          node.kind === 'cauldron' ||
          node.kind === 'rune_altar' ||
          node.kind === 'fletching_bench' ||
          node.kind === 'crafting_bench');
      const stationTutorialAlpha =
        !isSelfCraftingAtStation && isTutorialStation && nodeDist <= 9.5
          ? Math.max(0, Math.min(0.86, 1 - Math.max(0, nodeDist - 5.5) / 4))
          : 0;
      const nodeLabelAlpha = isSelfCraftingAtStation ? 0 : Math.max(baseLabelAlpha, stationTutorialAlpha);
      const pushNodeLabel = (drawLabel: () => void) => {
        if (nodeLabelAlpha <= 0.02) return;
        const alpha = nodeLabelAlpha;
        labelDraws.push(() => {
          ctx.save();
          ctx.globalAlpha *= alpha;
          drawLabel();
          ctx.restore();
        });
      };

      if (activeMiniEvent && serverNowForNodes >= node.depletedUntil) {
        const matchesEvent =
          (activeMiniEvent.skill === 'mining' && node.kind === 'ore_vein') ||
          (activeMiniEvent.skill === 'fishing' && node.kind === 'fishing_spot') ||
          (activeMiniEvent.skill === 'herblore' && node.kind === 'herb_patch') ||
          (activeMiniEvent.skill === 'woodcutting' && node.kind === 'tree') ||
          (activeMiniEvent.skill === 'runecrafting' &&
            (node.kind === 'rune_essence_rock' || node.kind === 'rune_altar'));
        if (matchesEvent) {
          const pulse = 0.5 + 0.5 * Math.sin(now / 260 + node.x * 1.1 + node.y * 0.7);
          ctx.save();
          ctx.strokeStyle = activeMiniEvent.accentColor;
          ctx.globalAlpha = 0.35 + pulse * 0.45;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(cx, cy + ts * 0.12, ts * (0.42 + pulse * 0.08), ts * (0.24 + pulse * 0.05), 0, 0, Math.PI * 2);
          ctx.stroke();
          const sparkY = cy - ts * (0.2 + ((now / 900 + node.x * 0.19) % 1) * 0.42);
          ctx.fillStyle = '#fffbeb';
          ctx.fillRect(Math.round(cx + Math.sin(now / 320 + node.y) * ts * 0.25), Math.round(sparkY), 2, 2);
          ctx.restore();
        }
      }

      if (node.kind === 'fishing_spot') {
        const tierColor =
          node.tierId === 'deep_fish' ? '#b388ff' : node.tierId === 'cove_fish' ? '#ffd54f' : '#7ae8ff';
        const ripplePhase = ((now / 1500 + node.x * 0.23 + node.y * 0.17) % 1);
        const ripple2 = ((ripplePhase + 0.5) % 1);
        yItems.push({
          sortY: (node.y + 0.3) * ts,
          draw: () => {
            ctx.save();
            // Twin shimmering concentric water rings
            for (const ph of [ripplePhase, ripple2]) {
              const rx = ts * (0.14 + ph * 0.34);
              const ry = rx * 0.52;
              ctx.globalAlpha = (1 - ph) * 0.78;
              ctx.strokeStyle = tierColor;
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.ellipse(cx, cy + ts * 0.04, rx, ry, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            // Subtle rising silver fish silhouette glint every few seconds
            const jumpCycle = ((now / 2600 + node.x * 0.37) % 1);
            if (jumpCycle < 0.26) {
              const jt = jumpCycle / 0.26;
              const jx = cx + (jt - 0.5) * ts * 0.36;
              const jy = cy - Math.sin(jt * Math.PI) * ts * 0.32;
              ctx.globalAlpha = Math.sin(jt * Math.PI);
              ctx.fillStyle = tierColor;
              ctx.fillRect(Math.round(jx - 3), Math.round(jy - 2), 6, 3);
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(Math.round(jx - 1), Math.round(jy - 2), 2, 1);
            }
            ctx.restore();
          }
        });
        pushNodeLabel(() => {
          this.drawWorldLabel(ctx, node.name, cx, node.y * ts - 2, tierColor, getPixelIconCanvas('node_fish'));
        });
      } else if (node.kind === 'campfire') {
        const stationTier = getCookingStationTier(node.id, node.tierId);
        const isIndoor = isIndoorCookingStation(node.id, node.tierId);
        const isGrand = stationTier >= 2 && isGrandKitchenNode(node.id);
        const kitchenKey =
          stationTier === 1
            ? `campfire_${campfireFrame}`
            : isGrand
              ? `cooking_kitchen_${campfireFrame}`
              : `field_kitchen_${campfireFrame}`;
        const fireImg =
          this.atlas.objects.get(kitchenKey) ?? this.atlas.objects.get(`campfire_${campfireFrame}`);
        const campfireGlow = this.getGlowSprite('campfire_glow', [
          [0, 'rgba(255, 162, 64, 0.38)'],
          [0.55, 'rgba(255, 110, 32, 0.14)'],
          [1, 'rgba(0, 0, 0, 0)']
        ]);
        const drawW = fireImg ? Math.round(ts * (fireImg.width / 32)) : ts;
        const drawH = fireImg ? Math.round(ts * (fireImg.height / 32)) : ts;
        const drawX = Math.round(cx - drawW / 2);
        const groundY = Math.round((node.y + 0.94) * ts);
        const fireMetrics = fireImg ? getSpriteGroundMetrics(fireImg) : { bottomFrac: 0.94, baseHalfWFrac: 0.44 };
        const fireDrawY = Math.round(groundY - fireMetrics.bottomFrac * drawH);
        const fireBaseHalfW = Math.round(drawW * fireMetrics.baseHalfWFrac);
        const underTile = this.getTileAt(node.x + 0.5, node.y + 0.92);

        const kitchenTheme = resolveKitchenStationTheme(this.map.id, node.id, stationTier, isIndoor);

        // 1. Biome-Integrated Organic Culinary Ground (replaces generic terracotta brick rectangles!)
        drawKitchenGround(ctx, kitchenTheme, cx, node.x, node.y, groundY, ts, now);

        // Check if any hero is currently performing a dish-specific Cooking Spectacle at this kitchen!
        let activeCookSpec: CookingSpectacleFrame | null = null;
        let activeChefArrived = false;
        for (const pl of this.snapshot.players) {
          const isPlSelf = pl.id === this.self?.id;
          const plSkill = isPlSelf ? (this.self.activeSkill ?? pl.activeSkill) : pl.activeSkill;
          const plUntil = isPlSelf ? (this.self.skillAnimUntil ?? pl.skillAnimUntil) : pl.skillAnimUntil;
          const plStart = isPlSelf ? (this.self.skillAnimStartedAt ?? pl.skillAnimStartedAt) : pl.skillAnimStartedAt;
          const plTx = isPlSelf ? (this.self.skillTargetX ?? pl.skillTargetX) : pl.skillTargetX;
          const plTy = isPlSelf ? (this.self.skillTargetY ?? pl.skillTargetY) : pl.skillTargetY;
          const plDishId = isPlSelf ? (this.self.skillActivityIcon ?? pl.skillActivityIcon) : pl.skillActivityIcon;
          const plNodeId = isPlSelf ? (this.self.skillNodeId ?? pl.skillNodeId) : pl.skillNodeId;
          if (
            plSkill === 'cooking' &&
            plTx === node.x &&
            plTy === node.y &&
            (!plUntil || plUntil > serverNowForNodes)
          ) {
            activeCookSpec = resolveCookingSpectacle(
              serverNowForNodes,
              plStart,
              plUntil,
              isPlSelf ? this.self.skillActivityLabel : null,
              plDishId,
              plNodeId ?? node.id,
              node.tierId
            );
            const cw = this.playerCookWalkPos.get(pl.id);
            const curX = cw ? cw.x : pl.x;
            const curY = cw ? cw.y : pl.y;
            activeChefArrived =
              Math.hypot(node.x + activeCookSpec.stationOffsetX - curX, node.y + activeCookSpec.stationOffsetY - curY) <=
              0.18;
            break;
          }
        }

        const chimneyX = stationTier === 1 ? cx : drawX + drawW * (isGrand ? 0.68 : 0.71);
        const chimneyY = stationTier === 1 ? fireDrawY + drawH * 0.25 : fireDrawY + drawH * (isGrand ? 0.06 : 0.07);
        const ovenX = stationTier === 1 ? cx : drawX + drawW * (isGrand ? 0.68 : 0.71);
        const ovenY = stationTier === 1 ? fireDrawY + drawH * 0.6 : fireDrawY + drawH * (isGrand ? 0.67 : 0.68);
        const boardX =
          stationTier === 1
            ? cx - ts * 0.62
            : isIndoor
              ? cx - ts * 1.72
              : isGrand
                ? drawX + drawW * (19 / 72)
                : drawX + drawW * (12.5 / 54);
        const boardY =
          stationTier === 1
            ? groundY - ts * 0.34
            : isIndoor
              ? groundY - ts * 0.78
              : isGrand
                ? fireDrawY + drawH * (27.5 / 48)
                : fireDrawY + drawH * (25.5 / 44);
        const cauldronX = cx + ts * 1.54;
        const cauldronY = groundY - ts * 0.86;
        const bellX = drawX + drawW * 0.9;
        const bellY = fireDrawY + drawH * 0.5;
        const pxUnit = Math.max(2, Math.round(ts / 16));

        // Unique biome-specific culinary pergola / awning / hanging copper rack cleanly behind the cooking range!
        yItems.push({
          sortY: (node.y + 0.28) * ts,
          draw: () => {
            drawKitchenArchitecture(
              ctx,
              kitchenTheme,
              cx,
              groundY,
              fireDrawY,
              ts,
              now,
              Boolean(activeCookSpec)
            );
          }
        });

        // Dedicated visible prep stump on Tier 1 wilderness campfires & side serving shelf on compact Field Kitchens!
        if (stationTier === 1) {
          yItems.push({
            sortY: (node.y + 0.92) * ts,
            draw: () => {
              drawCampfirePrepBlock(ctx, cx - ts * 0.62, groundY, ts, kitchenTheme);
            }
          });
        } else if (!isIndoor && !isGrand) {
          yItems.push({
            sortY: (node.y + 0.92) * ts,
            draw: () => {
              drawCompactKitchenServingShelf(ctx, cx + ts * 0.94, groundY, ts);
            }
          });
        }

        // For Indoor Grand Tavern / Master Kitchens, render separate flanking Butcher Prep Island (West) & Copper Cauldron Range (East)!
        if (isIndoor) {
          const wingY = Math.round((node.y + 0.94) * ts);
          yItems.push({
            sortY: (node.y + 0.92) * ts,
            draw: () => {
              // West Butcher Prep Island (cutting block, fresh catch, herbs & hanging cleaver)
              const wx = Math.round(cx - ts * 2.1);
              const wy = Math.round(wingY - ts * 0.92);
              const ww = Math.round(ts * 1.05);
              const wh = Math.round(ts * 0.88);
              this.drawGroundedContactShadow(ctx, wx + ww / 2, wingY, ww * 0.48);
              ctx.save();
              ctx.fillStyle = '#1c140f';
              ctx.fillRect(wx - 1, wy - 1, ww + 2, wh + 2);
              ctx.fillStyle = '#5c361a';
              ctx.fillRect(wx, wy + Math.round(wh * 0.32), ww, Math.round(wh * 0.68));
              ctx.fillStyle = '#3b2412';
              ctx.fillRect(wx + 3, wy + Math.round(wh * 0.46), ww - 6, Math.round(wh * 0.36));
              // Oak butcher block counter top
              ctx.fillStyle = '#c99254';
              ctx.fillRect(wx - 1, wy, ww + 2, Math.round(wh * 0.34));
              ctx.fillStyle = '#e6c38d';
              ctx.fillRect(wx + 2, wy + 2, ww - 4, Math.round(wh * 0.16));
              // Fresh cutting board + herbs + knife on West Island
              ctx.fillStyle = '#f8fafc';
              ctx.fillRect(wx + Math.round(ww * 0.18), wy + 3, Math.round(ww * 0.36), Math.max(3, Math.round(wh * 0.14)));
              ctx.fillStyle = '#22c55e';
              ctx.fillRect(wx + Math.round(ww * 0.58), wy + 3, 4, 4);
              ctx.fillStyle = '#ef4444';
              ctx.fillRect(wx + Math.round(ww * 0.68), wy + 4, 3, 3);

              // East Copper Cauldron & Spice Range (simmering pot, saffron jars & ladle!)
              const ex = Math.round(cx + ts * 1.15);
              const ey = wy;
              this.drawGroundedContactShadow(ctx, ex + ww / 2, wingY, ww * 0.48);
              ctx.fillStyle = '#1c140f';
              ctx.fillRect(ex - 1, ey - 1, ww + 2, wh + 2);
              ctx.fillStyle = '#4f4944';
              ctx.fillRect(ex, ey + Math.round(wh * 0.32), ww, Math.round(wh * 0.68));
              ctx.fillStyle = '#8c4a2f';
              ctx.fillRect(ex + 2, ey + Math.round(wh * 0.48), ww - 4, Math.round(wh * 0.36));
              ctx.fillStyle = '#78716c';
              ctx.fillRect(ex - 1, ey, ww + 2, Math.round(wh * 0.34));
              // Gleaming copper stew pot + colorful spice jars on East Range
              ctx.fillStyle = '#b45309';
              ctx.fillRect(ex + Math.round(ww * 0.15), ey - 4, Math.round(ww * 0.44), Math.round(wh * 0.32));
              ctx.fillStyle = '#f59e0b';
              ctx.fillRect(ex + Math.round(ww * 0.2), ey - 3, Math.round(ww * 0.24), Math.round(wh * 0.14));
              ctx.fillStyle = '#ef4444';
              ctx.fillRect(ex + Math.round(ww * 0.68), ey - 3, 4, 6);
              ctx.fillStyle = '#facc15';
              ctx.fillRect(ex + Math.round(ww * 0.8), ey - 3, 4, 6);
              ctx.restore();
            }
          });
        }

        yItems.push({
          sortY: (node.y + 0.94) * ts,
          draw: () => {
            const liveCookSpec = activeChefArrived ? activeCookSpec : null;
            // Warm hearth glow pool radiating from the brick oven (flares hugely during Log Ignition, Oven Fire, Smoker Bellows, or Flambé!)
            const isLogIgnition = liveCookSpec?.stage === 'load_logs';
            const isOvenRoar = liveCookSpec?.stage === 'oven_fire';
            const isSmoker = liveCookSpec?.stage === 'hearth_smoke';
            const isFlambe = liveCookSpec?.stage === 'flambe_sear';
            const flicker = 0.88 + 0.12 * Math.sin(now / (isOvenRoar || isLogIgnition ? 55 : 110) + node.x);
            const glowBoost = isOvenRoar ? 1.68 : isLogIgnition ? 1.5 : isFlambe ? 1.4 : isSmoker ? 1.32 : 1.15;
            const glowR = ts * glowBoost * flicker;
            ctx.drawImage(campfireGlow, ovenX - glowR, ovenY - glowR * 0.9, glowR * 2, glowR * 2);

            this.drawGroundedContactShadow(ctx, cx, groundY, fireBaseHalfW);
            if (fireImg) {
              ctx.drawImage(this.sharp(fireImg), drawX, fireDrawY, drawW, drawH);
            }
            this.drawGroundEmbeddingDetail(ctx, cx, groundY, fireBaseHalfW, underTile, node.x * 5 + node.y * 11);

            // Cozy rising smoke puffs billowing out of the brick oven chimney (or Tier 1 campfire!)
            const smokeCount = isSmoker ? 7 : isOvenRoar || isFlambe || isLogIgnition ? 5 : 3;
            const smokePeriod = isSmoker ? 820 : isOvenRoar || isLogIgnition ? 920 : isFlambe ? 1150 : 1850;
            const smokeCol = liveCookSpec ? liveCookSpec.steamColor : '#e7e5e4';
            for (let s = 0; s < smokeCount; s++) {
              const ph = (now / smokePeriod + s / smokeCount) % 1;
              const driftX = Math.sin(ph * 5.2 + s * 1.9 + node.x) * (4 + ph * (isSmoker ? 9 : 5));
              const sx = chimneyX + driftX;
              const sy = chimneyY - ph * ts * (isSmoker ? 1.25 : isOvenRoar || isLogIgnition ? 1.08 : 0.78);
              const sz = Math.round(pxUnit * (1.2 + ph * (isSmoker ? 2.4 : isOvenRoar ? 1.8 : 1.2)));
              ctx.save();
              ctx.globalAlpha = Math.sin(ph * Math.PI) * (isSmoker ? 0.85 : isOvenRoar || isLogIgnition ? 0.78 : 0.48);
              ctx.fillStyle = (isOvenRoar || isLogIgnition) && s % 2 === 0 ? liveCookSpec!.flameColors[2] : smokeCol;
              ctx.fillRect(Math.round(sx - sz / 2), Math.round(sy - sz / 2), sz, sz);
              if (ph < 0.38 && (isOvenRoar || isFlambe || isSmoker || isLogIgnition)) {
                ctx.fillStyle = liveCookSpec!.flameColors[2];
                ctx.fillRect(Math.round(sx - 1), Math.round(sy), 2, 2);
              }
              ctx.restore();
            }

            // Live Per-Dish Kitchen Station Spectacle Overlays (anchored directly ON the cutting board, firebox, copper pot & plating ledge!)
            if (liveCookSpec) {
              const [fOut, fMid, fIn, fCore] = liveCookSpec.flameColors;
              ctx.save();
              if (liveCookSpec.stage === 'load_logs') {
                // Split firewood kindling flare inside the arched brick firebox + FIRE UP! callout!
                const sp = liveCookSpec.stageProgress;
                const flare = Math.sin(Math.min(1, sp * 1.2) * Math.PI);
                const fh = Math.round(ts * (0.2 + flare * 0.34));
                const fw = Math.round(ts * (0.24 + flare * 0.16));
                ctx.fillStyle = fOut;
                ctx.fillRect(Math.round(ovenX - fw / 2), Math.round(ovenY - fh * 0.7), fw, Math.round(fh * 0.8));
                ctx.fillStyle = fMid;
                ctx.fillRect(Math.round(ovenX - fw * 0.34), Math.round(ovenY - fh * 0.92), Math.round(fw * 0.68), Math.round(fh * 0.85));
                ctx.fillStyle = fCore;
                ctx.fillRect(Math.round(ovenX - fw * 0.16), Math.round(ovenY - fh * 0.55), Math.round(fw * 0.32), Math.round(fh * 0.45));
                for (let e = 0; e < 6; e++) {
                  const ep = (now / 420 + e * 0.17) % 1;
                  const ex = ovenX + Math.sin(ep * 6 + e * 1.8) * (ts * 0.28);
                  const ey = ovenY - 2 - ep * ts * 0.56;
                  ctx.globalAlpha = Math.max(0, 1 - ep);
                  ctx.fillStyle = e % 2 === 0 ? '#fde047' : '#f97316';
                  ctx.fillRect(Math.round(ex), Math.round(ey), pxUnit, pxUnit);
                }
                ctx.globalAlpha = Math.min(0.86, flare * 1.05);
                ctx.font = '800 9px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                const callX = Math.round(ovenX + ts * 0.48);
                const callY = Math.round(fireDrawY - 20 - sp * 6);
                ctx.lineWidth = 2.5;
                ctx.strokeStyle = '#2a1205';
                ctx.strokeText(liveCookSpec.beatCallout, callX, callY);
                ctx.fillStyle = '#fde047';
                ctx.fillText(liveCookSpec.beatCallout, callX, callY);
              } else if (
                liveCookSpec.stage === 'prep_setup' ||
                liveCookSpec.stage === 'prep_chop' ||
                liveCookSpec.stage === 'prep_slice'
              ) {
                // Render the ACTUAL raw catch/ingredient sitting directly ON TOP OF the maple cutting board!
                const beat =
                  liveCookSpec.pose === 'skill_cook_chop_down' || liveCookSpec.pose === 'skill_cook_slice_b';
                const rawSpriteId = getRawPrepSpriteId(liveCookSpec.dishId) ?? liveCookSpec.dishId;
                if (rawSpriteId) {
                  const rawCanvas = getItemSpriteCanvas(rawSpriteId);
                  const rawSz = Math.round(ts * 0.42);
                  const recoilY = beat ? 1 : 0;
                  ctx.save();
                  ctx.imageSmoothingEnabled = false;
                  ctx.globalAlpha = 0.98;
                  ctx.drawImage(
                    rawCanvas,
                    Math.round(boardX - rawSz / 2),
                    Math.round(boardY - rawSz * 0.68 + recoilY),
                    rawSz,
                    rawSz
                  );
                  ctx.restore();
                }
                if (liveCookSpec.stage !== 'prep_setup') {
                  // Dish-colored ingredient flecks dancing directly off the maple cutting board!
                  const pulse = (now % 170) / 170;
                  const colors = liveCookSpec.ingredientColors;
                  for (let c = 0; c < 4; c++) {
                    const ang = -Math.PI * 0.88 + (c / 3) * Math.PI * 0.76;
                    const lift = Math.sin(pulse * Math.PI) * (beat ? 9 : 5);
                    const fx = boardX + Math.cos(ang) * (4 + pulse * 8);
                    const fy = boardY - 3 - lift + Math.sin(c * 2.1) * 2;
                    ctx.globalAlpha = 0.92 - pulse * 0.45;
                    ctx.fillStyle = colors[c % colors.length];
                    ctx.fillRect(Math.round(fx), Math.round(fy), pxUnit, pxUnit);
                  }
                }
              } else if (liveCookSpec.stage === 'hearth_smoke') {
                // BILLOWING HEARTH SMOKER CLOUDS + BELLOWS EMBER FLARES pouring out of brick oven mouth!
                const sp = liveCookSpec.stageProgress;
                const pump = liveCookSpec.pose === 'skill_cook_bellows_b';
                for (let m = 0; m < 6; m++) {
                  const mp = (now / 620 + m / 6) % 1;
                  const mx = ovenX + Math.sin(mp * 5 + m * 1.6) * (6 + mp * 8);
                  const my = ovenY - 3 - mp * ts * 0.78;
                  const msz = Math.round(pxUnit * (1.4 + mp * 2.0));
                  ctx.globalAlpha = Math.sin(mp * Math.PI) * 0.82;
                  ctx.fillStyle = m % 3 === 0 ? liveCookSpec.steamColor : m % 3 === 1 ? '#e2e8f0' : fMid;
                  ctx.fillRect(Math.round(mx - msz / 2), Math.round(my - msz / 2), msz, msz);
                }
                if (pump) {
                  ctx.globalAlpha = 0.92;
                  ctx.fillStyle = fMid;
                  ctx.fillRect(Math.round(ovenX - 6), Math.round(ovenY - 6), 12, 8);
                  ctx.fillStyle = fCore;
                  ctx.fillRect(Math.round(ovenX - 3), Math.round(ovenY - 4), 6, 4);
                }
                ctx.globalAlpha = Math.min(0.86, Math.sin(sp * Math.PI) * 1.1);
                ctx.font = '800 9px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                const callX = Math.round(ovenX + ts * 0.48);
                const callY = Math.round(fireDrawY - 20 - sp * 7);
                ctx.lineWidth = 2.5;
                ctx.strokeStyle = '#1c140f';
                ctx.strokeText(liveCookSpec.beatCallout, callX, callY);
                ctx.fillStyle = liveCookSpec.accentColor;
                ctx.fillText(liveCookSpec.beatCallout, callX, callY);
              } else if (liveCookSpec.stage === 'oven_fire') {
                // DISH-COLORED ROARING BRICK OVEN FLAME ERUPTION (FWOOSH! / ROAST! / SIMMER! / INFERNO!)
                const sp = liveCookSpec.stageProgress;
                const roar = Math.sin(Math.min(1, sp * 1.15) * Math.PI);
                const isInferno = liveCookSpec.styleId === 'volcanic_cinderfish';
                const flameH = Math.round(ts * ((isInferno ? 0.44 : 0.32) + roar * (isInferno ? 0.56 : 0.44)));
                const flameW = Math.round(ts * ((isInferno ? 0.34 : 0.28) + roar * 0.24));
                const sway = Math.round(Math.sin(now / 45) * 3);

                ctx.fillStyle = fOut;
                ctx.fillRect(Math.round(ovenX - flameW / 2), Math.round(ovenY - flameH * 0.72), flameW, Math.round(flameH * 0.88));
                ctx.fillStyle = fMid;
                ctx.fillRect(Math.round(ovenX - flameW * 0.38 + sway * 0.5), Math.round(ovenY - flameH * 0.92), Math.round(flameW * 0.76), Math.round(flameH * 0.92));
                ctx.fillStyle = fIn;
                ctx.fillRect(Math.round(ovenX - flameW * 0.24 + sway), Math.round(ovenY - flameH), Math.round(flameW * 0.48), Math.round(flameH * 0.78));
                ctx.fillStyle = fCore;
                ctx.fillRect(Math.round(ovenX - flameW * 0.12 + sway * 0.5), Math.round(ovenY - flameH * 0.55), Math.round(flameW * 0.24), Math.round(flameH * 0.42));

                for (let e = 0; e < (isInferno ? 10 : 7); e++) {
                  const ep = (now / 400 + e * 0.14) % 1;
                  const ang = -Math.PI * 0.75 + (e / 6) * Math.PI * 1.1;
                  const dist = 4 + ep * ts * (isInferno ? 0.72 : 0.58);
                  ctx.globalAlpha = Math.max(0, 1 - ep);
                  ctx.fillStyle = e % 3 === 0 ? fCore : e % 2 === 0 ? fIn : fMid;
                  ctx.fillRect(
                    Math.round(ovenX + Math.cos(ang) * dist),
                    Math.round(ovenY - 2 + Math.sin(ang) * dist * 0.7 - ep * 8),
                    pxUnit,
                    pxUnit
                  );
                }

                ctx.globalAlpha = Math.min(0.86, roar * 1.05);
                ctx.font = '800 9px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                const callX = Math.round(ovenX + ts * 0.48);
                const callY = Math.round(fireDrawY - 20 - sp * 7);
                ctx.lineWidth = 2.5;
                ctx.strokeStyle = '#2a1205';
                ctx.strokeText(liveCookSpec.beatCallout, callX, callY);
                ctx.fillStyle = liveCookSpec.accentColor;
                ctx.fillText(liveCookSpec.beatCallout, callX, callY);
              } else if (
                liveCookSpec.stage === 'flambe_sear' ||
                liveCookSpec.stage === 'skillet_baste' ||
                liveCookSpec.stage === 'cauldron_stir'
              ) {
                const useCauldron = isIndoor && liveCookSpec.stage === 'cauldron_stir';
                const fxOriginX = useCauldron ? cauldronX : ovenX;
                const fxOriginY = useCauldron ? cauldronY : ovenY;
                for (let e = 0; e < (useCauldron ? 6 : 4); e++) {
                  const ep = (now / (useCauldron ? 640 : 520) + e / (useCauldron ? 6 : 4)) % 1;
                  const ex = fxOriginX + Math.sin(ep * 6 + e * 2) * (ts * (useCauldron ? 0.18 : 0.22));
                  const ey = fxOriginY - ep * ts * 0.52;
                  ctx.globalAlpha = (1 - ep) * 0.9;
                  ctx.fillStyle = useCauldron
                    ? e % 2 === 0
                      ? liveCookSpec.ingredientColors[e % liveCookSpec.ingredientColors.length]
                      : liveCookSpec.steamColor
                    : e % 2 === 0
                      ? fIn
                      : fMid;
                  ctx.fillRect(Math.round(ex), Math.round(ey), pxUnit, pxUnit);
                }
              } else if (liveCookSpec.stage === 'serve_reveal' && isGrand) {
                const pulse = Math.sin(liveCookSpec.stageProgress * Math.PI);
                if (liveCookSpec.dishId) {
                  const servedCanvas = getItemSpriteCanvas(liveCookSpec.dishId);
                  const servedSz = Math.round(ts * 0.4);
                  ctx.save();
                  ctx.imageSmoothingEnabled = false;
                  ctx.globalAlpha = Math.min(1, 0.45 + pulse * 0.55);
                  ctx.drawImage(
                    servedCanvas,
                    Math.round(bellX - ts * 0.14 - servedSz / 2),
                    Math.round(bellY - servedSz * 0.55),
                    servedSz,
                    servedSz
                  );
                  ctx.restore();
                }
                ctx.globalAlpha = pulse * 0.95;
                ctx.strokeStyle = liveCookSpec.accentColor;
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.arc(bellX, bellY, 4 + liveCookSpec.stageProgress * 7, -Math.PI * 0.85, -Math.PI * 0.15);
                ctx.stroke();
              }
              ctx.restore();
            }
          }
        });
        const labelCol = stationTier === 4 ? '#d8b4fe' : stationTier === 3 ? '#7dd3fc' : '#ffbe6b';
        const kitchenLabelY = fireDrawY - 4 - getKitchenLabelLiftPx(kitchenTheme, ts);
        pushNodeLabel(() => {
          this.drawWorldLabel(ctx, node.name, cx, kitchenLabelY, labelCol, getPixelIconCanvas('node_fire'));
        });
      } else if (node.kind === 'tree') {
        const isDepleted = node.depletedUntil > serverNowForNodes || node.hp <= 0;
        const speciesKey =
          node.tierId === 'birch_tree'
            ? 'tree_birch'
            : node.tierId === 'willow_tree'
              ? 'tree_willow'
              : node.tierId === 'ashen_tree'
                ? 'tree_ashen'
                : node.tierId === 'elderwood_tree'
                  ? 'tree_elderwood'
                  : 'tree_oak';
        const treeVariantIdx = (hash2d(resourceMapSeed, speciesKey.length * 17, 353) + resourceTierIdx) % 5;
        const flipTree = ((hash2d(Math.round(node.x * 13), Math.round(node.y * 17), 359) + resourceTierIdx) & 1) === 1;
        const treeScale = 0.94 + (hash2d(Math.round(node.x * 11), Math.round(node.y * 19), 367) % 13) * 0.01;
        const fullTreeImg =
          this.atlas.objects.get(`${speciesKey}_v${treeVariantIdx}`) ?? this.atlas.objects.get(speciesKey);
        const stumpImg = this.atlas.objects.get('tree_stump');
        const labelColor =
          node.tierId === 'ashen_tree'
            ? '#fb923c'
            : node.tierId === 'elderwood_tree'
              ? '#d6a6ff'
              : node.tierId === 'willow_tree'
                ? '#78e3ad'
                : node.tierId === 'birch_tree'
                  ? '#e8f582'
                  : node.tierId === 'pine_tree'
                    ? '#34d399'
                    : '#a6e68a';
        const leafBurstCol =
          node.tierId === 'ashen_tree'
            ? '#fb923c'
            : node.tierId === 'elderwood_tree'
              ? '#c084fc'
              : node.tierId === 'birch_tree'
                ? '#bef264'
                : node.tierId === 'pine_tree'
                  ? '#10b981'
                  : '#4ade80';

        const groundY = Math.round((node.y + 0.96) * ts);
        const treeDrawW = fullTreeImg ? Math.round(ts * (fullTreeImg.width / 32) * treeScale) : ts;
        const treeDrawH = fullTreeImg ? Math.round(ts * (fullTreeImg.height / 32) * treeScale) : ts;
        const treeMetrics = fullTreeImg ? getSpriteGroundMetrics(fullTreeImg) : { bottomFrac: 0.96, baseHalfWFrac: 0.24 };
        const stumpMetrics = stumpImg ? getSpriteGroundMetrics(stumpImg) : { bottomFrac: 0.94, baseHalfWFrac: 0.34 };
        const canopyTopY = isDepleted
          ? Math.round(groundY - stumpMetrics.bottomFrac * ts)
          : Math.round(groundY - treeMetrics.bottomFrac * treeDrawH);
        const pivotY = groundY;
        const baseHalfW = isDepleted
          ? Math.round(ts * stumpMetrics.baseHalfWFrac)
          : Math.max(Math.round(ts * 0.24), Math.round(treeDrawW * treeMetrics.baseHalfWFrac));
        const underTile = this.getTileAt(node.x + 0.5, node.y + 0.92);

        const activeHit = this.nodeHitShake.get(node.id);
        const hitElapsed = activeHit ? now - activeHit.at : 9999;
        if (activeHit && hitElapsed >= 300) {
          this.nodeHitShake.delete(node.id);
        }
        const activeFell = this.fellingTrees.get(node.id);
        const fellElapsed = activeFell ? now - activeFell.startedAt : 9999;
        if (activeFell && fellElapsed >= 780) {
          this.fellingTrees.delete(node.id);
        }

        yItems.push({
          sortY: (node.y + 0.96) * ts,
          draw: () => {
            ctx.save();
            if (!isDepleted) {
              this.drawDappledCanopyShade(ctx, cx, groundY, treeDrawW, node.x * 13 + node.y * 7);
            }
            this.drawGroundedContactShadow(ctx, cx, groundY, baseHalfW);
            if (isDepleted) {
              if (stumpImg) {
                ctx.drawImage(this.sharp(stumpImg), node.x * ts, groundY - stumpMetrics.bottomFrac * ts, ts, ts);
              }
              this.drawGroundEmbeddingDetail(ctx, cx, groundY, baseHalfW, underTile, node.x * 7 + node.y * 13);
              // Gravity-accelerated 90-degree timber felling fall into the stump!
              if (activeFell && fellElapsed < 780) {
                const fellSprite =
                  this.atlas.objects.get(`${activeFell.speciesKey}_v${treeVariantIdx}`) ??
                  this.atlas.objects.get(activeFell.speciesKey) ??
                  fullTreeImg;
                if (fellSprite) {
                  const fellMetrics = getSpriteGroundMetrics(fellSprite);
                  const fellTopY = groundY - fellMetrics.bottomFrac * treeDrawH;
                  const t = fellElapsed / 780;
                  const fallFrac = Math.min(1, t / 0.68);
                  const easedFall = fallFrac * fallFrac;
                  const bounce = t > 0.68 && t < 0.8 ? -Math.sin(((t - 0.68) / 0.12) * Math.PI) * 0.05 : 0;
                  const angle = activeFell.dir * (easedFall * (Math.PI * 0.48) + bounce);
                  const fadeAlpha = t <= 0.68 ? 1 : Math.max(0, 1 - (t - 0.68) / 0.32);

                  ctx.save();
                  ctx.globalAlpha = fadeAlpha;
                  ctx.translate(cx, pivotY);
                  ctx.rotate(angle);
                  if (flipTree) ctx.scale(-1, 1);
                  ctx.drawImage(this.sharp(fellSprite), -treeDrawW / 2, fellTopY - pivotY, treeDrawW, treeDrawH);
                  ctx.restore();

                  // Leaf & dust impact burst where the felled canopy hits the turf
                  if (t >= 0.6) {
                    const puffT = Math.min(1, (t - 0.6) / 0.4);
                    const landX = cx + activeFell.dir * treeDrawH * 0.62;
                    const landY = pivotY - 2;
                    ctx.save();
                    ctx.globalAlpha = Math.max(0, 1 - puffT);
                    for (let p = 0; p < 7; p++) {
                      const spread = (p - 3) * (ts * 0.13);
                      const lx = landX + spread + activeFell.dir * puffT * 10;
                      const ly = landY - Math.sin(puffT * Math.PI) * (10 + (p % 3) * 5) + (p % 2) * 3;
                      ctx.fillStyle = p % 2 === 0 ? leafBurstCol : '#d6c7a1';
                      ctx.fillRect(Math.round(lx), Math.round(ly), p % 3 === 0 ? 4 : 3, 3);
                    }
                    ctx.restore();
                  }
                }
              }
            } else if (fullTreeImg) {
              const isShaking = activeHit && hitElapsed >= 0 && hitElapsed < 280;
              const damp = isShaking ? Math.exp(-hitElapsed / 115) : 0;
              const shakeX = isShaking ? Math.sin(hitElapsed / 20) * damp * 3.8 * activeHit.dir : 0;
              const shakeRot = isShaking ? Math.sin(hitElapsed / 22) * damp * 0.045 * activeHit.dir : 0;
              const sharpFullTree = this.sharp(fullTreeImg);

              ctx.save();
              ctx.translate(cx + shakeX, pivotY);
              if (shakeRot !== 0) ctx.rotate(shakeRot);
              if (flipTree) {
                ctx.save();
                ctx.scale(-1, 1);
                ctx.drawImage(sharpFullTree, -treeDrawW / 2, canopyTopY - pivotY, treeDrawW, treeDrawH);
                ctx.restore();
              } else {
                ctx.drawImage(sharpFullTree, -treeDrawW / 2, canopyTopY - pivotY, treeDrawW, treeDrawH);
              }

              // Progressive axe felling-notch carved visibly into the lower trunk (works on 1-log Oaks & multi-log trees alike!)
              const notchRec = this.treeChopNotchHits.get(node.id);
              const notchActive = Boolean(notchRec && now - notchRec.lastAt < 25_000);
              if (!notchActive && notchRec) {
                this.treeChopNotchHits.delete(node.id);
              }
              if (node.hp < node.maxHp || notchActive) {
                const hpFrac = node.hp < node.maxHp ? (node.maxHp - node.hp) / Math.max(1, node.maxHp) : 0;
                const hitFrac = notchActive && notchRec ? Math.min(0.85, notchRec.count / 7) : 0;
                const damageFrac = Math.min(1, Math.max(hpFrac, hitFrac));
                const notchW = Math.max(4, Math.round(ts * (0.09 + damageFrac * 0.14)));
                const notchH = Math.max(4, Math.round(ts * (0.08 + damageFrac * 0.04)));
                const notchSide = activeHit ? -activeHit.dir : notchRec ? -notchRec.dir : -1;
                const nx = notchSide < 0 ? Math.round(-ts * 0.13) : Math.round(ts * 0.13 - notchW);
                const ny = Math.round(-ts * 0.3);
                ctx.fillStyle = '#1c140f';
                ctx.fillRect(nx, ny, notchW, notchH);
                ctx.fillStyle = '#d9b07e';
                ctx.fillRect(nx + (notchSide < 0 ? 1 : 0), ny + 1, Math.max(1, notchW - 1), Math.max(1, notchH - 2));
                // Fresh pale sapwood highlight along the upper bevel of the V-notch
                ctx.fillStyle = '#f3d9ad';
                ctx.fillRect(nx + (notchSide < 0 ? 1 : 1), ny + 1, Math.max(1, notchW - 2), 1);
              }
              ctx.restore();
              this.drawGroundEmbeddingDetail(ctx, cx, groundY, baseHalfW, underTile, node.x * 7 + node.y * 13);

              // Crisp woodchips & fluttering canopy leaves bursting on each axe strike!
              if (isShaking) {
                const p = hitElapsed / 280;
                ctx.save();
                ctx.globalAlpha = Math.max(0, 1 - p);
                for (let k = 0; k < 5; k++) {
                  const chipDir = k % 2 === 0 ? -activeHit.dir : activeHit.dir;
                  const bx = cx + chipDir * (4 + p * (10 + k * 3));
                  const by = (k < 3 ? pivotY - ts * 0.24 : canopyTopY + ts * 0.45) - Math.sin(p * Math.PI) * 9 + p * 8;
                  ctx.fillStyle = k < 3 ? (k === 0 ? '#f3d5a5' : '#9a683a') : leafBurstCol;
                  ctx.fillRect(Math.round(bx), Math.round(by), 3, 3);
                }
                ctx.restore();
              }
            }
            ctx.restore();
          }
        });
        if (!isDepleted && node.hp < node.maxHp) {
          labelDraws.push(() => {
            const barW = Math.round(ts * 0.72);
            const barX = cx - barW / 2;
            const barY = canopyTopY - 2;
            ctx.fillStyle = 'rgba(0,0,0,0.78)';
            ctx.fillRect(barX - 1, barY - 1, barW + 2, 6);
            ctx.fillStyle = '#9ae66e';
            ctx.fillRect(barX, barY, Math.max(0, barW * (node.hp / Math.max(1, node.maxHp))), 4);
          });
        }
        pushNodeLabel(() => {
          if (isDepleted) {
            const secs = Math.max(1, Math.ceil((node.depletedUntil - serverNowForNodes) / 1000));
            this.drawWorldLabel(ctx, `Regrowing (${secs}s)`, cx, node.y * ts + 2, '#b0a79b');
          } else {
            this.drawWorldLabel(
              ctx,
              node.name,
              cx,
              canopyTopY - 4,
              labelColor,
              getPixelIconCanvas('node_axe')
            );
          }
        });
      } else if (node.kind === 'ore_vein') {
        const isDepleted = node.depletedUntil > serverNowForNodes || node.hp <= 0;
        const oreDef = MINING_ORE_TIERS[node.tierId] ?? MINING_ORE_TIERS.copper_vein;
        const veinCol = oreDef.veinColor;
        const oreBaseKey = isDepleted
          ? 'ore_depleted'
          : node.tierId === 'obsidian_vein' || node.tierId === 'magma_vein'
            ? 'ore_obsidian'
            : node.tierId === 'starlight_vein'
              ? 'ore_starlight'
              : node.tierId === 'mithril_vein'
                ? 'ore_mithril'
                : node.tierId === 'iron_vein' || node.tierId === 'silver_vein'
                  ? 'ore_iron'
                  : 'ore_copper';
        const oreVariantIdx = (hash2d(resourceMapSeed, oreBaseKey.length * 13, 307) + resourceTierIdx) % 3;
        const flipOre = ((hash2d(Math.round(node.x * 13), Math.round(node.y * 17), 311) + resourceTierIdx) & 1) === 1;
        const oreImg = isDepleted
          ? this.atlas.objects.get('ore_depleted')
          : this.atlas.objects.get(`${oreBaseKey}_v${oreVariantIdx}`) ?? this.atlas.objects.get(oreBaseKey);
        const drawW = oreImg ? ts * (oreImg.width / 32) : ts;
        const drawH = oreImg ? ts * (oreImg.height / 32) : ts;
        const groundY = (node.y + 0.95) * ts;
        const oreMetrics = oreImg ? getSpriteGroundMetrics(oreImg) : { bottomFrac: 0.95, baseHalfWFrac: 0.42 };
        const topY = groundY - oreMetrics.bottomFrac * drawH;
        const baseHalfW = drawW * oreMetrics.baseHalfWFrac;
        const underTile = this.getTileAt(node.x + 0.5, node.y + 0.92);

        const activeHit = this.nodeHitShake.get(node.id);
        const hitElapsed = activeHit ? now - activeHit.at : 9999;
        if (activeHit && hitElapsed >= 260) {
          this.nodeHitShake.delete(node.id);
        }

        yItems.push({
          sortY: (node.y + 0.95) * ts,
          draw: () => {
            ctx.save();
            this.drawGroundedContactShadow(ctx, cx, groundY, baseHalfW);
            const isShaking = !isDepleted && activeHit && hitElapsed >= 0 && hitElapsed < 240;
            const shakeX = isShaking ? Math.sin(hitElapsed / 17) * Math.exp(-hitElapsed / 90) * 3.2 * activeHit.dir : 0;
            if (oreImg) {
              const sharpOre = this.sharp(oreImg);
              const ox = cx - drawW / 2 + shakeX;
              if (flipOre) {
                ctx.save();
                ctx.translate(ox + drawW, topY);
                ctx.scale(-1, 1);
                ctx.drawImage(sharpOre, 0, 0, drawW, drawH);
                ctx.restore();
              } else {
                ctx.drawImage(sharpOre, ox, topY, drawW, drawH);
              }
            }
            this.drawGroundEmbeddingDetail(ctx, cx, groundY, baseHalfW, underTile, node.x * 13 + node.y * 7);
            if (!isDepleted) {
              // Subtle animated mineral glint pixel across crystal seams
              const glintPhase = (now / 420 + node.x * 1.3 + node.y) % 4;
              if (glintPhase < 0.7) {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(Math.round(cx + ts * 0.08 + shakeX), Math.round(cy - ts * 0.14), 2, 2);
              }
              // Crisp pickaxe strike sparks & stone chips on impact!
              if (isShaking) {
                const p = hitElapsed / 240;
                ctx.globalAlpha = Math.max(0, 1 - p);
                for (let s = 0; s < 6; s++) {
                  const ang = -Math.PI * 0.88 + (s / 5) * Math.PI * 0.76;
                  const dist = 5 + p * ts * 0.42;
                  const sx = cx + Math.cos(ang) * dist;
                  const sy = cy - ts * 0.06 + Math.sin(ang) * dist + p * p * 10;
                  ctx.fillStyle = s % 3 === 0 ? '#ffffff' : s % 3 === 1 ? '#fde047' : veinCol;
                  ctx.fillRect(Math.round(sx), Math.round(sy), s % 2 === 0 ? 3 : 2, 2);
                }
              }
            }
            ctx.restore();
          }
        });
        if (!isDepleted && node.hp < node.maxHp) {
          labelDraws.push(() => {
            const barW = Math.round(ts * 0.72);
            const barX = cx - barW / 2;
            const barY = topY - 4;
            ctx.fillStyle = 'rgba(0,0,0,0.78)';
            ctx.fillRect(barX - 1, barY - 1, barW + 2, 6);
            ctx.fillStyle = veinCol;
            ctx.fillRect(barX, barY, Math.max(0, barW * (node.hp / Math.max(1, node.maxHp))), 4);
          });
        }
        pushNodeLabel(() => {
          if (isDepleted) {
            const secs = Math.max(1, Math.ceil((node.depletedUntil - serverNowForNodes) / 1000));
            this.drawWorldLabel(ctx, `Replenishing (${secs}s)`, cx, node.y * ts + 2, '#a8a29e');
          } else {
            this.drawWorldLabel(ctx, node.name, cx, topY - 6, veinCol, getPixelIconCanvas('node_pickaxe'));
          }
        });
      } else if (node.kind === 'anvil') {
        const smithMeta = getSmithingStationMeta(node.id, node.tierId);
        const isSmelterStation = smithMeta.role === 'smelter';
        const isIndoorFoundry = smithMeta.isIndoor;
        const anvilFrame = Math.floor(now / 260 + node.x) % 2;
        const mainKey = isSmelterStation ? `smelter_${anvilFrame}` : `anvil_${anvilFrame}`;
        const anvilImg =
          this.atlas.objects.get(mainKey) ??
          this.atlas.objects.get(isSmelterStation ? 'smelter_0' : 'anvil_0');
        const drawW = anvilImg ? Math.round(ts * (anvilImg.width / 32)) : ts;
        const drawH = anvilImg ? Math.round(ts * (anvilImg.height / 32)) : ts;
        const groundY = Math.round((node.y + 0.96) * ts);
        const anvilMetrics = anvilImg ? getSpriteGroundMetrics(anvilImg) : { bottomFrac: 0.96, baseHalfWFrac: 0.44 };
        const topY = Math.round(groundY - anvilMetrics.bottomFrac * drawH);
        const baseHalfW = Math.round(drawW * anvilMetrics.baseHalfWFrac);
        const underTile = this.getTileAt(node.x + 0.5, node.y + 0.92);

        // Check if any hero is currently performing a multi-stage Smithing Spectacle at this foundry/smelter!
        let activeSmithSpec: SmithingSpectacleFrame | null = null;
        let activeSmithArrived = false;
        for (const pl of this.snapshot.players) {
          const isPlSelf = pl.id === this.self?.id;
          const plSkill = isPlSelf ? (this.self.activeSkill ?? pl.activeSkill) : pl.activeSkill;
          const plUntil = isPlSelf ? (this.self.skillAnimUntil ?? pl.skillAnimUntil) : pl.skillAnimUntil;
          const plStart = isPlSelf ? (this.self.skillAnimStartedAt ?? pl.skillAnimStartedAt) : pl.skillAnimStartedAt;
          const plTx = isPlSelf ? (this.self.skillTargetX ?? pl.skillTargetX) : pl.skillTargetX;
          const plTy = isPlSelf ? (this.self.skillTargetY ?? pl.skillTargetY) : pl.skillTargetY;
          const plItemId = isPlSelf ? (this.self.skillActivityIcon ?? pl.skillActivityIcon) : pl.skillActivityIcon;
          const plNodeId = isPlSelf ? (this.self.skillNodeId ?? pl.skillNodeId) : pl.skillNodeId;
          if (
            plSkill === 'smithing' &&
            plTx === node.x &&
            plTy === node.y &&
            (!plUntil || plUntil > serverNowForNodes)
          ) {
            activeSmithSpec = resolveSmithingSpectacle(
              serverNowForNodes,
              plStart,
              plUntil,
              isPlSelf ? this.self.skillActivityLabel : null,
              plItemId,
              plNodeId ?? node.id,
              node.tierId
            );
            const sw = this.playerSmithWalkPos.get(pl.id);
            const curX = sw ? sw.x : pl.x;
            const curY = sw ? sw.y : pl.y;
            activeSmithArrived =
              Math.hypot(node.x + activeSmithSpec.stationOffsetX - curX, node.y + activeSmithSpec.stationOffsetY - curY) <=
              0.2;
            break;
          }
        }
        const liveSmithSpec = activeSmithArrived ? activeSmithSpec : null;

        const forgeTheme = resolveForgeStationTheme(this.map.id, node.id, isIndoorFoundry, isSmelterStation);
        const forgeAnchors = getForgeStationAnchors(forgeTheme);

        // 1. Biome-Integrated Organic Foundry/Quarry Ground (replaces pasted firebrick rectangles!)
        drawForgeGround(ctx, forgeTheme, cx, node.x, node.y, ts, now, Boolean(activeSmithSpec));

        // Unique biome-matched rear smithy architecture (quarry lean-to canopy, iron crucible hoist, exhaust hood, royal armory beam!)
        yItems.push({
          sortY: (node.y + 0.30) * ts,
          draw: () => {
            drawForgeArchitecture(ctx, forgeTheme, cx, groundY, topY, ts, now, Boolean(activeSmithSpec));
          }
        });

        const anvilGlow = this.getGlowSprite('anvil_glow', [
          [0, 'rgba(251, 146, 60, 0.42)'],
          [0.55, 'rgba(239, 68, 68, 0.16)'],
          [1, 'rgba(0, 0, 0, 0)']
        ]);
        const quenchPropImg = sceneryAtlas.props.get('quench_trough');
        const grindPropImg = sceneryAtlas.props.get('grindstone');
        const smelterWingImg =
          this.atlas.objects.get(`smelter_${anvilFrame}`) ?? this.atlas.objects.get('smelter_0');

        // 2. Render Dedicated Flanking Foundry Workstations anchored directly from `getForgeStationAnchors`!
        if (isIndoorFoundry) {
          // Indoor Grand Master Foundry:
          // Far-West Blast Smelter + Ingot Mold Table | Center Horned Anvil | East Armor Mandrel Bench | Far-East Grindstone & Front-East Quench Barrel!
          yItems.push({
            sortY: (node.y + 0.94) * ts,
            draw: () => {
              ctx.save();
              // West Blast Smelter Kiln + Animated Pumping Leather Bellows (centered at cx - 1.68*ts)
              if (smelterWingImg) {
                const sw = ts * (smelterWingImg.width / 32);
                const sh = ts * (smelterWingImg.height / 32);
                const sx = cx - ts * 1.68 - sw / 2;
                const sy = groundY - sh * 0.95;
                const glR = ts * 1.15 * (0.88 + 0.12 * Math.sin(now / 115 + 1));
                ctx.drawImage(anvilGlow, cx - ts * 1.75 - glR, cy - glR, glR * 2, glR * 2);
                this.drawGroundedContactShadow(ctx, cx - ts * 1.68, groundY, sw * 0.46);
                ctx.drawImage(this.sharp(smelterWingImg), sx, sy, sw, sh);
                // Live glowing molten ingot fill inside the smelter's cast-iron mold table during smelt_pour!
                if (liveSmithSpec?.stage === 'smelt_pour') {
                  drawMoltenMoldGlowOverlay(
                    ctx,
                    cx + forgeAnchors.mold.x * ts,
                    groundY - forgeAnchors.mold.yAbove * ts,
                    ts,
                    liveSmithSpec.moltenColors,
                    liveSmithSpec.stageProgress,
                    now
                  );
                }
                // Living pumping double-board leather bellows feeding air & sparks into the Blast Smelter!
                this.drawForgeBellowsMotion(
                  ctx,
                  cx - ts * 2.48,
                  groundY - ts * 0.34,
                  ts,
                  now,
                  Boolean(activeSmithSpec),
                  1
                );
              }
              // East Armorer's Mandrel & Riveting Bench (centered at cx + 1.25*ts)
              const bx = Math.round(cx + ts * 1.25 - ts * 0.52);
              const by = Math.round(groundY - ts * 0.92);
              const bw = Math.round(ts * 1.04);
              const bh = Math.round(ts * 0.9);
              this.drawGroundedContactShadow(ctx, bx + bw / 2, groundY, bw * 0.48);
              ctx.fillStyle = '#1c140f';
              ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
              ctx.fillStyle = '#5c3419';
              ctx.fillRect(bx, by + Math.round(bh * 0.34), bw, Math.round(bh * 0.66));
              ctx.fillStyle = '#3b210e';
              ctx.fillRect(bx + 3, by + Math.round(bh * 0.5), bw - 6, Math.round(bh * 0.34));
              // Heavy iron-bound oak armorer's worktop
              ctx.fillStyle = '#854d27';
              ctx.fillRect(bx, by + Math.round(bh * 0.14), bw, Math.round(bh * 0.24));
              ctx.fillStyle = '#b8763e';
              ctx.fillRect(bx + 1, by + Math.round(bh * 0.14), bw - 2, Math.max(2, Math.round(bh * 0.08)));
              // Curved steel breastplate blank + brass rivets + iron shaping stake on bench top!
              const plateCol = liveSmithSpec?.stage === 'armor_rivet' ? liveSmithSpec.sheenColor : '#94a3b8';
              ctx.fillStyle = '#1e293b';
              ctx.fillRect(bx + 5, by + Math.round(bh * 0.04), Math.round(bw * 0.42), Math.round(bh * 0.24));
              ctx.fillStyle = plateCol;
              ctx.fillRect(bx + 6, by + Math.round(bh * 0.06), Math.round(bw * 0.36), Math.round(bh * 0.18));
              ctx.fillStyle = '#fde047';
              ctx.fillRect(bx + 8, by + Math.round(bh * 0.11), 2, 2);
              ctx.fillRect(bx + 14, by + Math.round(bh * 0.11), 2, 2);
              // Chasing hammer & rivet punch resting on right side of bench
              ctx.fillStyle = '#78350f';
              ctx.fillRect(bx + Math.round(bw * 0.64), by + Math.round(bh * 0.1), 2, Math.round(bh * 0.18));
              ctx.fillStyle = '#cbd5e1';
              ctx.fillRect(bx + Math.round(bw * 0.58), by + Math.round(bh * 0.08), 7, 3);
              // Far-East Pedaled Sandstone Grindstone Wheel with continuous spinning wheel & sparks!
              if (grindPropImg) {
                const grindGroundY = (node.y + 0.78) * ts;
                const gx = cx + forgeAnchors.grindstone.x * ts - ts * 0.52;
                const gy = grindGroundY - ts * 0.96;
                this.drawGroundedContactShadow(ctx, cx + forgeAnchors.grindstone.x * ts, grindGroundY, ts * 0.36);
                ctx.drawImage(this.sharp(grindPropImg), gx, gy, ts, ts);
                this.drawGrindstoneMotion(
                  ctx,
                  gx + ts * 0.5,
                  gy + ts * 0.42,
                  ts,
                  now,
                  node.x,
                  liveSmithSpec?.stage === 'forge_grind'
                );
              }
              ctx.restore();
            }
          });
          // Front-East Oak Quench Barrel cleanly seated on lower-east foundry apron with rising steam wisps!
          if (quenchPropImg) {
            const qy = groundY + (forgeAnchors.quench.groundDy ?? 0.72) * ts;
            yItems.push({
              sortY: qy,
              draw: () => {
                ctx.save();
                const qx = cx + forgeAnchors.quench.x * ts - ts * 0.5;
                this.drawGroundedContactShadow(ctx, cx + forgeAnchors.quench.x * ts, qy, ts * 0.34);
                ctx.drawImage(this.sharp(quenchPropImg), qx, qy - ts * 0.94, ts, ts);
                this.drawQuenchSteamMotion(ctx, qx + ts * 0.5, qy - ts * 0.66, ts, now, node.x + 1.1);
                ctx.restore();
              }
            });
          }
        } else if (isSmelterStation) {
          // Outdoor Ironpeak Blast Smelter: Flanking Left Pumping Bellows + Right Oak Quench Barrel!
          yItems.push({
            sortY: (node.y + 0.98) * ts,
            draw: () => {
              ctx.save();
              this.drawForgeBellowsMotion(
                ctx,
                cx - ts * 1.18,
                groundY - ts * 0.34,
                ts,
                now,
                Boolean(activeSmithSpec),
                1
              );
              if (quenchPropImg) {
                const qx = cx + forgeAnchors.quench.x * ts - ts * 0.5;
                this.drawGroundedContactShadow(ctx, cx + forgeAnchors.quench.x * ts, groundY, ts * 0.34);
                ctx.drawImage(this.sharp(quenchPropImg), qx, groundY - ts * 0.94, ts, ts);
                this.drawQuenchSteamMotion(ctx, qx + ts * 0.5, groundY - ts * 0.66, ts, now, node.x + 2.5);
              }
              ctx.restore();
            }
          });
        } else {
          // Outdoor Quarry Forge & Anvil (Starfall Quarry & Ironpeak Forge):
          // West Quench Barrel (-1.56t) | Cast-Iron Ingot Mold Bench (-0.96t) | Rear-Left Bellows
          // | Center Furnace & Horned Anvil | Compact Armor Riveting Stake (+0.96t) | East Sandstone Grindstone (+1.56t)!
          yItems.push({
            sortY: (node.y + 0.93) * ts,
            draw: () => {
              ctx.save();
              // Rear-left pumping quarry bellows tucked neatly into furnace side tuyere
              this.drawForgeBellowsMotion(
                ctx,
                cx - ts * 0.84,
                groundY - ts * 0.62,
                ts * 0.8,
                now,
                Boolean(activeSmithSpec),
                1
              );
              if (quenchPropImg) {
                const qx = cx + forgeAnchors.quench.x * ts - ts * 0.5;
                this.drawGroundedContactShadow(ctx, cx + forgeAnchors.quench.x * ts, groundY, ts * 0.34);
                ctx.drawImage(this.sharp(quenchPropImg), qx, groundY - ts * 0.94, ts, ts);
                this.drawQuenchSteamMotion(ctx, qx + ts * 0.5, groundY - ts * 0.66, ts, now, node.x);
              }
              // Dedicated Cast-Iron Ingot Mold Bench — recessed bar molds dynamically fill during smelt_pour!
              drawQuarryIngotMoldBench(
                ctx,
                cx + forgeAnchors.mold.x * ts,
                groundY,
                ts,
                liveSmithSpec?.stage === 'smelt_pour' ? liveSmithSpec.moltenColors : null,
                liveSmithSpec?.stage === 'smelt_pour' ? liveSmithSpec.stageProgress : 0,
                now
              );
              // Compact Armorer's Iron Riveting Stake — curved metal plate appears during armor_rivet!
              drawQuarryArmorStake(
                ctx,
                cx + forgeAnchors.armorBench.x * ts,
                groundY,
                ts,
                liveSmithSpec?.stage === 'armor_rivet' ? liveSmithSpec.sheenColor : null
              );
              if (grindPropImg) {
                const gx = cx + forgeAnchors.grindstone.x * ts - ts * 0.5;
                const gy = groundY - ts * 0.94;
                this.drawGroundedContactShadow(ctx, cx + forgeAnchors.grindstone.x * ts, groundY, ts * 0.36);
                ctx.drawImage(this.sharp(grindPropImg), gx, gy, ts, ts);
                this.drawGrindstoneMotion(
                  ctx,
                  gx + ts * 0.5,
                  gy + ts * 0.42,
                  ts,
                  now,
                  node.x + 4,
                  liveSmithSpec?.stage === 'forge_grind'
                );
              }
              ctx.restore();
            }
          });
        }

        // 3. Central Station Sprite (Blast Smelter Kiln OR Furnace & Horned Anvil) + Live Workpiece & Chimney Sparks!
        yItems.push({
          sortY: (node.y + 0.96) * ts,
          draw: () => {
            ctx.save();
            const isHeating = Boolean(
              activeSmithSpec &&
                (activeSmithSpec.stage === 'smelt_bellows' ||
                  activeSmithSpec.stage === 'forge_heat' ||
                  activeSmithSpec.stage === 'smelt_pour')
            );
            const flicker = (isHeating ? 1.18 : 0.88) + 0.14 * Math.sin(now / (isHeating ? 75 : 120) + node.x);
            const glowR = ts * (isSmelterStation ? 1.4 : 1.15) * flicker;
            ctx.drawImage(anvilGlow, cx - glowR, cy + ts * 0.04 - glowR, glowR * 2, glowR * 2);

            this.drawGroundedContactShadow(ctx, cx, groundY, baseHalfW);
            if (anvilImg) {
              ctx.drawImage(this.sharp(anvilImg), cx - drawW / 2, topY, drawW, drawH);
            }
            this.drawGroundEmbeddingDetail(ctx, cx, groundY, baseHalfW, underTile, node.x * 17 + node.y * 5);

            // Live glowing molten mold fill directly inside outdoor Blast Smelter's Cast-Iron Mold Table!
            if (isSmelterStation && liveSmithSpec?.stage === 'smelt_pour') {
              drawMoltenMoldGlowOverlay(
                ctx,
                cx + forgeAnchors.mold.x * ts,
                groundY - forgeAnchors.mold.yAbove * ts,
                ts,
                liveSmithSpec.moltenColors,
                liveSmithSpec.stageProgress,
                now
              );
            }
            // Live discipline-shaped glowing workpiece resting squarely ON TOP of the horned anvil face!
            if (
              !isSmelterStation &&
              liveSmithSpec &&
              (liveSmithSpec.stage === 'forge_hammer' || liveSmithSpec.stage === 'armor_shape')
            ) {
              drawAnvilWorkpieceOverlay(
                ctx,
                cx + forgeAnchors.anvil.x * ts,
                groundY - forgeAnchors.anvil.yAbove * ts,
                ts,
                liveSmithSpec.discipline,
                liveSmithSpec.moltenColors,
                liveSmithSpec.sheenColor,
                liveSmithSpec.pose === 'skill_smith_strike',
                now
              );
            }

            // Crisp rising pixel chimney embers & soot plumes (boosted in metal color during active smithing!)
            const emberCount = isHeating ? 6 : isSmelterStation ? 5 : 3;
            const emberCols = activeSmithSpec ? activeSmithSpec.moltenColors : ['#fb923c', '#fde047', '#f97316', '#d6d3d1'];
            for (let s = 0; s < emberCount; s++) {
              const ph = (now / (isHeating ? 780 : 1220) + s * (1 / emberCount)) % 1;
              const chimneyOff = isSmelterStation ? -ts * 0.08 : -ts * 0.24;
              const sx = cx + chimneyOff + Math.sin(ph * 6.5 + s * 1.4) * (isHeating ? 5 : 3);
              const sy = topY + 2 - ph * ts * (isHeating ? 0.82 : 0.56);
              ctx.globalAlpha = (1 - ph) * 0.86;
              ctx.fillStyle = emberCols[s % emberCols.length];
              ctx.fillRect(Math.round(sx), Math.round(sy), s % 2 === 0 ? 3 : 2, s % 2 === 0 ? 3 : 2);
            }
            ctx.restore();
          }
        });
        const forgeLabelY = topY - 4 - getForgeLabelLiftPx(forgeTheme, ts);
        pushNodeLabel(() => {
          this.drawWorldLabel(
            ctx,
            node.name,
            cx,
            forgeLabelY,
            smithMeta.color,
            getPixelIconCanvas('node_anvil')
          );
        });
      } else if (node.kind === 'herb_patch') {
        const isDepleted = node.depletedUntil > serverNowForNodes || node.hp <= 0;
        const herbColor =
          node.tierId === 'emberbloom_patch'
            ? '#f97316'
            : node.tierId === 'frostbloom_patch'
              ? '#67e8f9'
              : node.tierId === 'saffron_patch'
                ? '#facc15'
                : node.tierId === 'emberroot_patch'
                  ? '#fb923c'
                  : node.tierId === 'moonpetal_patch'
                    ? '#7dd3fc'
                    : '#86efac';
        const herbKey = isDepleted
          ? 'herb_depleted'
          : node.tierId === 'emberbloom_patch'
            ? 'herb_emberbloom'
            : node.tierId === 'frostbloom_patch'
              ? 'herb_frostbloom'
              : node.tierId === 'saffron_patch'
                ? 'herb_saffron'
                : node.tierId === 'emberroot_patch'
                  ? 'herb_emberroot'
                  : node.tierId === 'moonpetal_patch'
                    ? 'herb_moonpetal'
                    : 'herb_sunleaf';
        const herbImg = this.atlas.objects.get(herbKey);
        const drawW = herbImg ? Math.round(ts * (herbImg.width / 32)) : ts;
        const drawH = herbImg ? Math.round(ts * (herbImg.height / 32)) : ts;
        const groundY = Math.round((node.y + 0.92) * ts);
        const herbMetrics = herbImg ? getSpriteGroundMetrics(herbImg) : { bottomFrac: 0.94, baseHalfWFrac: 0.34 };
        const topY = Math.round(groundY - herbMetrics.bottomFrac * drawH);
        const baseHalfW = Math.round(drawW * herbMetrics.baseHalfWFrac);
        const underTile = this.getTileAt(node.x + 0.5, node.y + 0.9);

        const activeHerbHit = this.nodeHitShake.get(node.id);
        let herbShakeX = 0;
        let herbHitFlash = 0;
        if (activeHerbHit) {
          const hitAge = now - activeHerbHit.at;
          if (hitAge < 220) {
            const decay = 1 - hitAge / 220;
            herbShakeX = Math.round(Math.sin(hitAge * 0.085) * 2.5 * decay * activeHerbHit.dir);
            herbHitFlash = decay;
          } else {
            this.nodeHitShake.delete(node.id);
          }
        }

        yItems.push({
          sortY: (node.y + 0.9) * ts,
          draw: () => {
            ctx.save();
            this.drawGroundedContactShadow(ctx, cx, groundY, baseHalfW, 0.85);
            const sway = isDepleted ? 0 : Math.sin(now / 520 + node.x * 1.4 + node.y) * 1.0;
            const flipHerb = (hash2d(Math.round(node.x * 11), Math.round(node.y * 13), 211) & 1) === 1;
            if (herbImg) {
              const sharpHerb = this.sharp(herbImg);
              const hx = cx - drawW / 2 + sway + herbShakeX;
              if (flipHerb) {
                ctx.save();
                ctx.translate(hx + drawW, topY);
                ctx.scale(-1, 1);
                ctx.drawImage(sharpHerb, 0, 0, drawW, drawH);
                ctx.restore();
              } else {
                ctx.drawImage(sharpHerb, hx, topY, drawW, drawH);
              }
            }
            this.drawGroundEmbeddingDetail(ctx, cx, groundY, baseHalfW, underTile, node.x * 3 + node.y * 19);
            if (!isDepleted && herbHitFlash > 0.1) {
              // Brief fresh leaf rustle scatter on each shear snip!
              ctx.globalAlpha = herbHitFlash * 0.9;
              ctx.fillStyle = herbColor;
              ctx.fillRect(Math.round(cx - 5 + herbShakeX * 1.5), Math.round(topY + drawH * 0.34 - (1 - herbHitFlash) * 5), 2, 2);
              ctx.fillRect(Math.round(cx + 4 - herbShakeX * 1.3), Math.round(topY + drawH * 0.44 - (1 - herbHitFlash) * 6), 2, 2);
            }
            if (!isDepleted) {
              const dewPh = (now / 1400 + node.x * 0.4) % 1;
              if (dewPh < 0.7) {
                ctx.globalAlpha = Math.sin((dewPh / 0.7) * Math.PI) * 0.78;
                ctx.fillStyle = herbColor;
                ctx.fillRect(Math.round(cx + Math.sin(dewPh * 5) * 5), Math.round(topY + ts * 0.28 - dewPh * 8), 2, 2);
              }
            }
            if (!isDepleted && node.hp < node.maxHp && node.maxHp > 1) {
              const bw = Math.round(ts * 0.64);
              const bx = Math.round(cx - bw / 2);
              const by = Math.round(groundY + 2);
              ctx.globalAlpha = 0.92;
              ctx.fillStyle = 'rgba(18, 14, 12, 0.82)';
              ctx.fillRect(bx - 1, by - 1, bw + 2, 4);
              ctx.fillStyle = herbColor;
              ctx.fillRect(bx, by, Math.max(2, Math.round(bw * (node.hp / node.maxHp))), 2);
            }
            ctx.restore();
          }
        });
        pushNodeLabel(() => {
          if (isDepleted) {
            const secs = Math.max(1, Math.ceil((node.depletedUntil - serverNowForNodes) / 1000));
            this.drawWorldLabel(ctx, `Sprouting (${secs}s)`, cx, node.y * ts + 2, '#9ca3af');
          } else {
            this.drawWorldLabel(ctx, node.name, cx, topY - 2, herbColor, getPixelIconCanvas('node_herb'));
          }
        });
      } else if (node.kind === 'cauldron') {
        const cauldronGlow = this.getGlowSprite('cauldron_glow', [
          [0, 'rgba(74, 222, 128, 0.34)'],
          [0.6, 'rgba(34, 197, 94, 0.12)'],
          [1, 'rgba(0, 0, 0, 0)']
        ]);
        const cauldronFrame = Math.floor(now / 300 + node.x) % 2;
        const cauldronImg = this.atlas.objects.get(`cauldron_${cauldronFrame}`) ?? this.atlas.objects.get('cauldron_0');
        const drawW = cauldronImg ? ts * (cauldronImg.width / 32) : ts;
        const drawH = cauldronImg ? ts * (cauldronImg.height / 32) : ts;
        const groundY = (node.y + 0.95) * ts;
        const cauldronMetrics = cauldronImg ? getSpriteGroundMetrics(cauldronImg) : { bottomFrac: 0.95, baseHalfWFrac: 0.38 };
        const topY = groundY - cauldronMetrics.bottomFrac * drawH;
        const baseHalfW = drawW * cauldronMetrics.baseHalfWFrac;
        const underTile = this.getTileAt(node.x + 0.5, node.y + 0.92);
        const cauldronTheme = resolveCauldronStationTheme(this.map.id, node.id);

        // Detect live multi-stage Herblore Alchemy Spectacle at this cauldron!
        let activeHerbSpec: HerbloreSpectacleFrame | null = null;
        let activeBrewerArrived = false;
        for (const pl of this.snapshot.players) {
          const isPlSelf = pl.id === this.self?.id;
          const plSkill = isPlSelf ? (this.self.activeSkill ?? pl.activeSkill) : pl.activeSkill;
          const plUntil = isPlSelf ? (this.self.skillAnimUntil ?? pl.skillAnimUntil) : pl.skillAnimUntil;
          const plStart = isPlSelf ? (this.self.skillAnimStartedAt ?? pl.skillAnimStartedAt) : pl.skillAnimStartedAt;
          const plTx = isPlSelf ? (this.self.skillTargetX ?? pl.skillTargetX) : pl.skillTargetX;
          const plTy = isPlSelf ? (this.self.skillTargetY ?? pl.skillTargetY) : pl.skillTargetY;
          const plItemId = isPlSelf ? (this.self.skillActivityIcon ?? pl.skillActivityIcon) : pl.skillActivityIcon;
          const plVariant = isPlSelf ? (this.self.skillAnimVariant ?? pl.skillAnimVariant) : pl.skillAnimVariant;
          if (
            plSkill === 'herblore' &&
            plVariant === 'brew' &&
            plTx === node.x &&
            plTy === node.y &&
            (!plUntil || plUntil > serverNowForNodes)
          ) {
            activeHerbSpec = resolveHerbloreSpectacle(
              serverNowForNodes,
              plStart,
              plUntil,
              isPlSelf ? this.self.skillActivityLabel : null,
              plItemId
            );
            const hw = this.playerHerbWalkPos.get(pl.id);
            const curX = hw ? hw.x : pl.x;
            const curY = hw ? hw.y : pl.y;
            activeBrewerArrived =
              Math.hypot(node.x + activeHerbSpec.stationOffsetX - curX, node.y + activeHerbSpec.stationOffsetY - curY) <=
              0.2;
            break;
          }
        }
        const liveHerbSpec = activeBrewerArrived ? activeHerbSpec : null;
        drawCauldronGroundAndProps(
          ctx,
          cauldronTheme,
          cx,
          groundY,
          ts,
          now,
          liveHerbSpec
            ? {
                stage: liveHerbSpec.stage,
                stageProgress: liveHerbSpec.stageProgress,
                brewColor: liveHerbSpec.brewColor,
                brewHi: liveHerbSpec.brewHi,
                herbColor: liveHerbSpec.herbColor
              }
            : null
        );

        yItems.push({
          sortY: (node.y + 0.95) * ts,
          draw: () => {
            ctx.save();
            const pulse = (liveHerbSpec ? 1.05 : 0.85) + 0.15 * Math.sin(now / (liveHerbSpec ? 120 : 180) + node.x);
            const r = ts * 1.02 * pulse;
            ctx.drawImage(cauldronGlow, cx - r, cy - r, r * 2, r * 2);

            this.drawGroundedContactShadow(ctx, cx, groundY, baseHalfW);
            const activeCauldronImg =
              liveHerbSpec && liveHerbSpec.stage !== 'herb_grind'
                ? (this.atlas.objects.get(`cauldron_active_${cauldronFrame}`) ?? cauldronImg)
                : cauldronImg;
            if (activeCauldronImg) {
              ctx.drawImage(this.sharp(activeCauldronImg), cx - drawW / 2, topY, drawW, drawH);
            }
            this.drawGroundEmbeddingDetail(ctx, cx, groundY, baseHalfW, underTile, node.x * 23 + node.y * 5);

            // Live potion-tinted simmering liquid surface inside the cauldron rim during active brewing!
            const cauldronAnchors = getCauldronStationAnchors();
            const rimY = groundY - cauldronAnchors.cauldronRim.yAbove * ts;
            if (liveHerbSpec && liveHerbSpec.stage !== 'herb_grind') {
              ctx.fillStyle = liveHerbSpec.brewColor;
              ctx.beginPath();
              ctx.ellipse(cx, rimY, ts * 0.21, ts * 0.065, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = liveHerbSpec.brewHi;
              const swirlX = Math.sin(now / 150) * ts * 0.08;
              ctx.fillRect(Math.round(cx + swirlX - 3), Math.round(rimY - 1), 6, 2);
            }

            // Rising crisp pixel alchemy bubbles (tinted to the exact brewed potion color!)
            const bubCount = liveHerbSpec?.stage === 'cauldron_stir' || liveHerbSpec?.stage === 'cauldron_infuse' ? 6 : 3;
            for (let b = 0; b < bubCount; b++) {
              const ph = (now / (liveHerbSpec ? 820 : 1150) + b / bubCount) % 1;
              const bx = cx + Math.sin(ph * 5 + b * 2) * (liveHerbSpec ? 6 : 5);
              const by = rimY - ph * ts * (liveHerbSpec ? 0.64 : 0.52);
              ctx.globalAlpha = (1 - ph) * 0.88;
              ctx.fillStyle = liveHerbSpec
                ? b % 3 === 0
                  ? liveHerbSpec.brewColor
                  : b % 3 === 1
                    ? liveHerbSpec.brewHi
                    : '#ffffff'
                : b === 0
                  ? '#86efac'
                  : b === 1
                    ? '#bbf7d0'
                    : '#fde047';
              ctx.fillRect(Math.round(bx), Math.round(by), b % 2 === 1 ? 2 : 3, b % 2 === 1 ? 2 : 3);
            }
            ctx.restore();
          }
        });
        pushNodeLabel(() => {
          this.drawWorldLabel(ctx, node.name, cx, topY - 4, '#86efac', getPixelIconCanvas('node_cauldron'));
        });
      } else if (node.kind === 'rune_essence_rock') {
        const isDepleted = node.depletedUntil > serverNowForNodes || node.hp <= 0;
        const essColor = node.tierId === 'pure_essence_rock' ? '#38bdf8' : '#c084fc';
        const spireKey = isDepleted
          ? 'rune_essence_depleted'
          : node.tierId === 'pure_essence_rock'
            ? 'pure_essence'
            : 'rune_essence';
        const spireImg = this.atlas.objects.get(spireKey);
        const drawW = spireImg ? ts * (spireImg.width / 32) : ts;
        const drawH = spireImg ? ts * (spireImg.height / 32) : ts;
        const groundY = (node.y + 0.95) * ts;
        const spireMetrics = spireImg ? getSpriteGroundMetrics(spireImg) : { bottomFrac: 0.96, baseHalfWFrac: 0.38 };
        const topY = groundY - spireMetrics.bottomFrac * drawH;
        const baseHalfW = drawW * spireMetrics.baseHalfWFrac;
        const underTile = this.getTileAt(node.x + 0.5, node.y + 0.92);
        const activeEssHit = this.nodeHitShake.get(node.id);
        let essShakeX = 0;
        let essPulseFlash = 0;
        if (activeEssHit) {
          const hitAge = now - activeEssHit.at;
          if (hitAge < 250) {
            const decay = 1 - hitAge / 250;
            essShakeX = Math.sin(hitAge * 0.09) * 2.2 * decay * activeEssHit.dir;
            essPulseFlash = decay;
          } else {
            this.nodeHitShake.delete(node.id);
          }
        }
        const essGlow =
          !isDepleted && essPulseFlash > 0.05
            ? this.getGlowSprite('essence_pulse_glow', [
                [0, 'rgba(192, 132, 252, 0.45)'],
                [0.55, 'rgba(56, 189, 248, 0.16)'],
                [1, 'rgba(0, 0, 0, 0)']
              ])
            : null;

        yItems.push({
          sortY: (node.y + 0.95) * ts,
          draw: () => {
            ctx.save();
            if (essGlow && essPulseFlash > 0.05) {
              const r = ts * (0.72 + essPulseFlash * 0.42);
              ctx.globalAlpha = essPulseFlash * 0.9;
              ctx.drawImage(essGlow, cx - r, cy - r * 0.9, r * 2, r * 2);
              ctx.globalAlpha = 1;
            }
            this.drawGroundedContactShadow(ctx, cx, groundY, baseHalfW);
            if (spireImg) {
              ctx.drawImage(this.sharp(spireImg), cx - drawW / 2 + essShakeX, topY, drawW, drawH);
            }
            this.drawGroundEmbeddingDetail(ctx, cx, groundY, baseHalfW, underTile, node.x * 19 + node.y * 7);
            if (!isDepleted) {
              // Floating pixel arcane sparks drifting up the essence monolith
              for (let m = 0; m < 2; m++) {
                const ph = (now / 1400 + m * 0.5 + node.x * 0.2) % 1;
                const mx = cx + Math.sin(ph * 6.2 + m * 3) * (ts * 0.22);
                const my = (node.y + 0.72) * ts - ph * drawH * 0.85;
                ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.86;
                ctx.fillStyle = m === 0 ? essColor : '#ffffff';
                ctx.fillRect(Math.round(mx), Math.round(my), 2, 2);
              }
            }
            if (!isDepleted && node.hp < node.maxHp && node.maxHp > 1) {
              const bw = Math.round(ts * 0.7);
              const bx = Math.round(cx - bw / 2);
              const by = Math.round(groundY + 2);
              ctx.globalAlpha = 0.92;
              ctx.fillStyle = 'rgba(18, 14, 12, 0.82)';
              ctx.fillRect(bx - 1, by - 1, bw + 2, 4);
              ctx.fillStyle = essColor;
              ctx.fillRect(bx, by, Math.max(2, Math.round(bw * (node.hp / node.maxHp))), 2);
            }
            ctx.restore();
          }
        });
        pushNodeLabel(() => {
          if (isDepleted) {
            const secs = Math.max(1, Math.ceil((node.depletedUntil - serverNowForNodes) / 1000));
            this.drawWorldLabel(ctx, `Recharging (${secs}s)`, cx, node.y * ts + 2, '#94a3b8');
          } else {
            this.drawWorldLabel(ctx, node.name, cx, topY - 4, essColor, getPixelIconCanvas('node_rune'));
          }
        });
      } else if (node.kind === 'rune_altar') {
        const altarGlow = this.getGlowSprite('rune_altar_glow', [
          [0, 'rgba(167, 139, 250, 0.38)'],
          [0.55, 'rgba(56, 189, 248, 0.13)'],
          [1, 'rgba(0, 0, 0, 0)']
        ]);
        const altarFrame = Math.floor(now / 360 + node.y) % 2;
        const altarImg = this.atlas.objects.get(`rune_altar_${altarFrame}`) ?? this.atlas.objects.get('rune_altar_0');
        const drawW = altarImg ? ts * (altarImg.width / 32) : ts;
        const drawH = altarImg ? ts * (altarImg.height / 32) : ts;
        const groundY = (node.y + 0.96) * ts;
        const altarMetrics = altarImg ? getSpriteGroundMetrics(altarImg) : { bottomFrac: 0.96, baseHalfWFrac: 0.44 };
        const topY = groundY - altarMetrics.bottomFrac * drawH;
        const baseHalfW = drawW * altarMetrics.baseHalfWFrac;
        const underTile = this.getTileAt(node.x + 0.5, node.y + 0.92);
        const altarTheme = resolveRuneAltarStationTheme(this.map.id, node.id);

        // Detect live multi-stage Runecrafting Attunement Spectacle at this altar!
        let activeRuneSpec: RunecraftingSpectacleFrame | null = null;
        let activeRuneArrived = false;
        for (const pl of this.snapshot.players) {
          const isPlSelf = pl.id === this.self?.id;
          const plSkill = isPlSelf ? (this.self.activeSkill ?? pl.activeSkill) : pl.activeSkill;
          const plUntil = isPlSelf ? (this.self.skillAnimUntil ?? pl.skillAnimUntil) : pl.skillAnimUntil;
          const plStart = isPlSelf ? (this.self.skillAnimStartedAt ?? pl.skillAnimStartedAt) : pl.skillAnimStartedAt;
          const plTx = isPlSelf ? (this.self.skillTargetX ?? pl.skillTargetX) : pl.skillTargetX;
          const plTy = isPlSelf ? (this.self.skillTargetY ?? pl.skillTargetY) : pl.skillTargetY;
          const plItemId = isPlSelf ? (this.self.skillActivityIcon ?? pl.skillActivityIcon) : pl.skillActivityIcon;
          const plVariant = isPlSelf ? (this.self.skillAnimVariant ?? pl.skillAnimVariant) : pl.skillAnimVariant;
          if (
            plSkill === 'runecrafting' &&
            plVariant === 'imbue' &&
            plTx === node.x &&
            plTy === node.y &&
            (!plUntil || plUntil > serverNowForNodes)
          ) {
            activeRuneSpec = resolveRunecraftingSpectacle(
              serverNowForNodes,
              plStart,
              plUntil,
              isPlSelf ? this.self.skillActivityLabel : null,
              plItemId
            );
            const rw = this.playerRuneWalkPos.get(pl.id);
            const curX = rw ? rw.x : pl.x;
            const curY = rw ? rw.y : pl.y;
            activeRuneArrived =
              Math.hypot(node.x + activeRuneSpec.stationOffsetX - curX, node.y + activeRuneSpec.stationOffsetY - curY) <=
              0.2;
            break;
          }
        }
        const liveRuneSpec = activeRuneArrived ? activeRuneSpec : null;
        drawRuneAltarGroundAndProps(
          ctx,
          altarTheme,
          cx,
          groundY,
          ts,
          now,
          liveRuneSpec
            ? {
                stage: liveRuneSpec.stage,
                stageProgress: liveRuneSpec.stageProgress,
                primaryColor: liveRuneSpec.primaryColor,
                glowColor: liveRuneSpec.glowColor,
                coreColor: liveRuneSpec.coreColor
              }
            : null
        );

        yItems.push({
          sortY: (node.y + 0.96) * ts,
          draw: () => {
            ctx.save();
            const pulse = (liveRuneSpec ? 1.08 : 0.86) + 0.14 * Math.sin(now / (liveRuneSpec ? 130 : 240) + node.x);
            const r = ts * 1.15 * pulse;
            ctx.drawImage(altarGlow, cx - r, cy - r, r * 2, r * 2);

            this.drawGroundedContactShadow(ctx, cx, groundY, baseHalfW);
            if (altarImg) {
              ctx.drawImage(this.sharp(altarImg), cx - drawW / 2, topY, drawW, drawH);
            }
            this.drawGroundEmbeddingDetail(ctx, cx, groundY, baseHalfW, underTile, node.x * 29 + node.y * 3);

            const altarAnchors = getRuneAltarStationAnchors();
            const daisY = groundY - altarAnchors.dais.yAbove * ts;
            const crystalY = groundY - altarAnchors.crystal.yAbove * ts;

            // Glowing raw essence shard placed visibly ON the carved altar dais & illuminated elemental runestones!
            if (liveRuneSpec) {
              const pCol = liveRuneSpec.primaryColor;
              const cCol = liveRuneSpec.coreColor;
              // Elemental light on the altar's West & East corner runestones as they get inscribed!
              const westLit = liveRuneSpec.stage !== 'place_essence';
              const eastLit =
                liveRuneSpec.stage === 'inscribe_east' ||
                liveRuneSpec.stage === 'channel_surge' ||
                liveRuneSpec.stage === 'bind_rune' ||
                liveRuneSpec.stage === 'rune_reveal';
              if (westLit) {
                const wx = Math.round(cx + altarAnchors.westPillar.x * ts);
                const wy = Math.round(groundY - altarAnchors.westPillar.yAbove * ts);
                ctx.fillStyle = pCol;
                ctx.fillRect(wx - 2, wy - 2, 4, 4);
                ctx.fillStyle = cCol;
                ctx.fillRect(wx - 1, wy - 1, 2, 2);
              }
              if (eastLit) {
                const ex = Math.round(cx + altarAnchors.eastPillar.x * ts);
                const ey = Math.round(groundY - altarAnchors.eastPillar.yAbove * ts);
                ctx.fillStyle = pCol;
                ctx.fillRect(ex - 2, ey - 2, 4, 4);
                ctx.fillStyle = cCol;
                ctx.fillRect(ex - 1, ey - 1, 2, 2);
              }
              // Placed essence crystal shimmering squarely on top of the altar dais before final reveal!
              if (liveRuneSpec.stage !== 'rune_reveal') {
                const hover =
                  liveRuneSpec.stage === 'channel_surge' || liveRuneSpec.stage === 'bind_rune'
                    ? 3 + Math.sin(now / 110) * 2
                    : 0;
                ctx.fillStyle = '#1c140f';
                ctx.fillRect(Math.round(cx - 4), Math.round(daisY - 6 - hover), 8, 7);
                ctx.fillStyle = pCol;
                ctx.fillRect(Math.round(cx - 3), Math.round(daisY - 5 - hover), 6, 5);
                ctx.fillStyle = cCol;
                ctx.fillRect(Math.round(cx - 1), Math.round(daisY - 4 - hover), 2, 3);
              }
            }

            // Orbiting sanctuary rune sparks around the levitating crystal (accelerating & element-colored while attuning!)
            const orbCount = liveRuneSpec ? 4 : 2;
            const orbSpeed = liveRuneSpec?.stage === 'channel_surge' || liveRuneSpec?.stage === 'bind_rune' ? 210 : 520;
            for (let rIdx = 0; rIdx < orbCount; rIdx++) {
              const ang = now / orbSpeed + (rIdx * Math.PI * 2) / orbCount;
              const rx = cx + Math.cos(ang) * (ts * (liveRuneSpec ? 0.34 : 0.3));
              const ry = crystalY + Math.sin(ang) * (ts * 0.12);
              ctx.fillStyle = liveRuneSpec
                ? rIdx % 2 === 0
                  ? liveRuneSpec.primaryColor
                  : liveRuneSpec.coreColor
                : rIdx === 0
                  ? '#e9d5ff'
                  : '#7dd3fc';
              ctx.fillRect(Math.round(rx), Math.round(ry), liveRuneSpec ? 3 : 2, liveRuneSpec ? 3 : 2);
            }
            ctx.restore();
          }
        });
        pushNodeLabel(() => {
          this.drawWorldLabel(ctx, node.name, cx, topY - 4, '#c4b5fd', getPixelIconCanvas('node_rune'));
        });
      } else if (node.kind === 'fletching_bench' || node.kind === 'crafting_bench') {
        const isFletch = node.kind === 'fletching_bench';
        const benchImg = this.atlas.objects.get(node.kind);
        const drawW = benchImg ? ts * (benchImg.width / 32) : ts * 1.35;
        const drawH = benchImg ? ts * (benchImg.height / 32) : ts * 1.15;
        const groundY = (node.y + 0.96) * ts;
        const benchMetrics = benchImg
          ? getSpriteGroundMetrics(benchImg)
          : { bottomFrac: 0.94, baseHalfWFrac: 0.45 };
        const topY = groundY - benchMetrics.bottomFrac * drawH;
        const baseHalfW = drawW * benchMetrics.baseHalfWFrac;
        const underTile = this.getTileAt(node.x + 0.5, node.y + 0.92);
        const expectedSkill = isFletch ? 'fletching' : 'crafting';
        let isBenchBusy = false;
        for (const pl of this.snapshot.players) {
          const isPlSelf = pl.id === this.self?.id;
          const plSkill = isPlSelf ? (this.self.activeSkill ?? pl.activeSkill) : pl.activeSkill;
          const plUntil = isPlSelf ? (this.self.skillAnimUntil ?? pl.skillAnimUntil) : pl.skillAnimUntil;
          const plTx = isPlSelf ? (this.self.skillTargetX ?? pl.skillTargetX) : pl.skillTargetX;
          const plTy = isPlSelf ? (this.self.skillTargetY ?? pl.skillTargetY) : pl.skillTargetY;
          if (plSkill === expectedSkill && plTx === node.x && plTy === node.y && (!plUntil || plUntil > serverNowForNodes)) {
            isBenchBusy = true;
            break;
          }
        }
        const benchGlow = this.getGlowSprite(
          isFletch ? 'fletch_bench_glow' : 'craft_bench_glow',
          isFletch
            ? [
                [0, 'rgba(45, 212, 191, 0.22)'],
                [0.6, 'rgba(217, 119, 6, 0.08)'],
                [1, 'rgba(0, 0, 0, 0)']
              ]
            : [
                [0, 'rgba(251, 191, 36, 0.30)'],
                [0.55, 'rgba(56, 189, 248, 0.10)'],
                [1, 'rgba(0, 0, 0, 0)']
              ]
        );
        yItems.push({
          sortY: (node.y + 0.96) * ts,
          draw: () => {
            ctx.save();
            const pulse = (isBenchBusy ? 1.08 : 0.85) + 0.12 * Math.sin(now / (isBenchBusy ? 180 : 380) + node.x);
            const r = ts * (isBenchBusy ? 0.98 : 0.78) * pulse;
            ctx.drawImage(benchGlow, cx - r, cy - r * 0.9, r * 2, r * 2);
            this.drawGroundedContactShadow(ctx, cx, groundY, baseHalfW);
            if (benchImg) {
              ctx.drawImage(this.sharp(benchImg), cx - drawW / 2, topY, drawW, drawH);
            }
            this.drawGroundEmbeddingDetail(ctx, cx, groundY, baseHalfW, underTile, node.x * 17 + node.y * 7);

            // Subtle ambient jewel glint (Crafting) or working wood-shavings / facet sparks when busy!
            if (!isFletch) {
              const glintPhase = (now / 420 + node.x * 1.3 + node.y * 0.7) % 1;
              if (glintPhase < 0.38 || isBenchBusy) {
                const gx = Math.round(cx + (isBenchBusy ? Math.sin(now / 150) * 6 : -3));
                const gy = Math.round(topY + drawH * 0.42 - (isBenchBusy ? ((now / 30) % 7) : 0));
                ctx.fillStyle = '#fef08a';
                ctx.fillRect(gx - 2, gy, 5, 1);
                ctx.fillRect(gx, gy - 2, 1, 5);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(gx, gy, 1, 1);
              }
            }
            if (isBenchBusy) {
              for (let i = 0; i < 3; i++) {
                const t = ((now / 480) + i * 0.33) % 1;
                const sx = Math.round(cx + Math.sin(now / 160 + i * 2.1) * ts * 0.24);
                const sy = Math.round(topY + drawH * 0.38 - t * ts * 0.38);
                ctx.globalAlpha = 1 - t;
                ctx.fillStyle = isFletch
                  ? (i % 2 === 0 ? '#fde68a' : '#2dd4bf')
                  : (i % 2 === 0 ? '#38bdf8' : '#fde047');
                ctx.fillRect(sx, sy, 2, 2);
              }
            }
            ctx.restore();
          }
        });
        pushNodeLabel(() => {
          this.drawWorldLabel(
            ctx,
            node.name,
            cx,
            topY - 4,
            isFletch ? '#5eead4' : '#fcd34d',
            getPixelIconCanvas(isFletch ? 'node_fletch' : 'node_craft')
          );
        });
      } else if (node.kind === 'wayfaring_course') {
        const frame = Math.floor(now / 360 + node.x) % 2;
        const postImg = this.atlas.objects.get(`wayfaring_course_${frame}`);
        const drawW = postImg ? ts * (postImg.width / 32) : ts * 1.25;
        const drawH = postImg ? ts * (postImg.height / 32) : ts * 1.38;
        const groundY = (node.y + 0.96) * ts;
        const metrics = postImg ? getSpriteGroundMetrics(postImg) : { bottomFrac: 0.93, baseHalfWFrac: 0.4 };
        const topY = groundY - metrics.bottomFrac * drawH;
        const baseHalfW = drawW * metrics.baseHalfWFrac;
        const underTile = this.getTileAt(node.x + 0.5, node.y + 0.92);
        const trailGlow = this.getGlowSprite('wayfaring_trail_glow', [
          [0, 'rgba(52, 211, 153, 0.30)'],
          [0.58, 'rgba(16, 185, 129, 0.10)'],
          [1, 'rgba(0, 0, 0, 0)']
        ]);
        yItems.push({
          sortY: (node.y + 0.96) * ts,
          draw: () => {
            ctx.save();
            const pulse = 0.88 + 0.12 * Math.sin(now / 320 + node.x);
            const r = ts * 0.85 * pulse;
            ctx.drawImage(trailGlow, cx - r, cy - r * 0.9, r * 2, r * 2);
            this.drawGroundedContactShadow(ctx, cx, groundY, baseHalfW);
            if (postImg) {
              ctx.drawImage(this.sharp(postImg), cx - drawW / 2, topY, drawW, drawH);
            }
            this.drawGroundEmbeddingDetail(ctx, cx, groundY, baseHalfW, underTile, node.x * 13 + node.y * 5);
            ctx.restore();
          }
        });
        pushNodeLabel(() => {
          this.drawWorldLabel(ctx, node.name, cx, topY - 4, '#6ee7b7', getPixelIconCanvas('node_wayfare'));
        });
      } else if (node.kind === 'farm_plot') {
        const plotState = this.self?.farmPlots?.[node.id];
        const isReady = Boolean(plotState && serverNowForNodes >= plotState.readyAt);
        const isGrowing = Boolean(plotState && !isReady);
        const stageKey = isReady ? 'farm_plot_ready' : isGrowing ? 'farm_plot_growing' : 'farm_plot_empty';
        const plotImg = this.atlas.objects.get(stageKey);
        const drawW = plotImg ? ts * (plotImg.width / 32) : ts * 1.5;
        const drawH = plotImg ? ts * (plotImg.height / 32) : ts * 1.18;
        const groundY = (node.y + 0.96) * ts;
        const metrics = plotImg ? getSpriteGroundMetrics(plotImg) : { bottomFrac: 0.93, baseHalfWFrac: 0.48 };
        const topY = groundY - metrics.bottomFrac * drawH;
        const baseHalfW = drawW * metrics.baseHalfWFrac;
        const underTile = this.getTileAt(node.x + 0.5, node.y + 0.92);
        const seedDef = plotState ? FARM_SEED_DEFS[plotState.seedTemplateId] : undefined;
        const readyGlow = this.getGlowSprite('farm_ready_glow', [
          [0, 'rgba(250, 204, 21, 0.34)'],
          [0.6, 'rgba(132, 204, 22, 0.12)'],
          [1, 'rgba(0, 0, 0, 0)']
        ]);
        yItems.push({
          sortY: (node.y + 0.92) * ts,
          draw: () => {
            ctx.save();
            if (isReady) {
              const r = ts * (0.95 + 0.1 * Math.sin(now / 260 + node.x));
              ctx.drawImage(readyGlow, cx - r, cy - r * 0.85, r * 2, r * 2);
            }
            this.drawGroundedContactShadow(ctx, cx, groundY, baseHalfW);
            if (plotImg) {
              ctx.drawImage(this.sharp(plotImg), cx - drawW / 2, topY, drawW, drawH);
            }
            this.drawGroundEmbeddingDetail(ctx, cx, groundY, baseHalfW, underTile, node.x * 11 + node.y * 9);
            if (isReady) {
              for (let i = 0; i < 3; i++) {
                const t = ((now / 700) + i * 0.33) % 1;
                const sx = Math.round(cx + Math.sin(now / 220 + i * 2.1) * ts * 0.35);
                const sy = Math.round(topY + drawH * 0.35 - t * ts * 0.42);
                ctx.globalAlpha = 1 - t;
                ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#a3e635';
                ctx.fillRect(sx, sy, 2, 2);
              }
            } else if (isGrowing && plotState?.watered) {
              const sx = Math.round(cx + Math.sin(now / 300) * ts * 0.25);
              const sy = Math.round(topY + drawH * 0.45);
              ctx.fillStyle = '#38bdf8';
              ctx.fillRect(sx, sy, 2, 2);
            }
            ctx.restore();
          }
        });
        const remSecs = plotState ? Math.max(1, Math.ceil((plotState.readyAt - serverNowForNodes) / 1000)) : 0;
        const labelText = isReady
          ? `★ Harvest ${seedDef?.cropName ?? 'Crop'}!`
          : isGrowing
            ? `${seedDef?.cropName ?? 'Growing'} (${remSecs}s)`
            : node.name;
        const labelColor = isReady ? '#fde047' : isGrowing ? '#bef264' : '#a3e635';
        if (isReady) {
          labelDraws.push(() => {
            this.drawWorldLabel(ctx, labelText, cx, topY - 4, labelColor, getPixelIconCanvas('node_farm'));
          });
        } else {
          pushNodeLabel(() => {
            this.drawWorldLabel(ctx, labelText, cx, topY - 4, labelColor, getPixelIconCanvas('node_farm'));
          });
        }
      } else if (node.kind === 'ranch_pen') {
        const penState = this.self?.ranchPens?.[node.id];
        const isReady = Boolean(penState && serverNowForNodes >= penState.nextProduceAt);
        const isOccupied = Boolean(penState);
        const stageKey = isReady ? 'ranch_pen_ready' : isOccupied ? 'ranch_pen_occupied' : 'ranch_pen_empty';
        const penImg = this.atlas.objects.get(stageKey);
        const drawW = penImg ? ts * (penImg.width / 32) : ts * 1.56;
        const drawH = penImg ? ts * (penImg.height / 32) : ts * 1.3;
        const groundY = (node.y + 0.96) * ts;
        const metrics = penImg ? getSpriteGroundMetrics(penImg) : { bottomFrac: 0.93, baseHalfWFrac: 0.48 };
        const topY = groundY - metrics.bottomFrac * drawH;
        const baseHalfW = drawW * metrics.baseHalfWFrac;
        const underTile = this.getTileAt(node.x + 0.5, node.y + 0.92);
        const animalDef = penState ? RANCH_ANIMAL_DEFS[penState.animalId] : undefined;
        const ranchGlow = this.getGlowSprite('ranch_ready_glow', [
          [0, 'rgba(251, 146, 60, 0.32)'],
          [0.6, 'rgba(250, 204, 21, 0.12)'],
          [1, 'rgba(0, 0, 0, 0)']
        ]);
        yItems.push({
          sortY: (node.y + 0.95) * ts,
          draw: () => {
            ctx.save();
            if (isReady) {
              const r = ts * (1.0 + 0.1 * Math.sin(now / 260 + node.x));
              ctx.drawImage(ranchGlow, cx - r, cy - r * 0.85, r * 2, r * 2);
            }
            this.drawGroundedContactShadow(ctx, cx, groundY, baseHalfW);
            if (penImg) {
              ctx.drawImage(this.sharp(penImg), cx - drawW / 2, topY, drawW, drawH);
            }
            this.drawGroundEmbeddingDetail(ctx, cx, groundY, baseHalfW, underTile, node.x * 19 + node.y * 11);
            if (isReady) {
              for (let i = 0; i < 3; i++) {
                const t = ((now / 740) + i * 0.33) % 1;
                const sx = Math.round(cx - ts * 0.2 + Math.sin(now / 200 + i * 2) * ts * 0.25);
                const sy = Math.round(topY + drawH * 0.4 - t * ts * 0.38);
                ctx.globalAlpha = 1 - t;
                ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#fb923c';
                ctx.fillRect(sx, sy, 2, 2);
              }
            }
            ctx.restore();
          }
        });
        const remSecs = penState ? Math.max(1, Math.ceil((penState.nextProduceAt - serverNowForNodes) / 1000)) : 0;
        const labelText = isReady
          ? `★ Collect ${animalDef?.name ?? 'Produce'}!`
          : isOccupied
            ? `${animalDef?.name ?? 'Livestock'} (${remSecs}s)`
            : node.name;
        const labelColor = isReady ? '#fde047' : isOccupied ? '#fdba74' : '#fb923c';
        if (isReady) {
          labelDraws.push(() => {
            this.drawWorldLabel(ctx, labelText, cx, topY - 4, labelColor, getPixelIconCanvas('node_ranch'));
          });
        } else {
          pushNodeLabel(() => {
            this.drawWorldLabel(ctx, labelText, cx, topY - 4, labelColor, getPixelIconCanvas('node_ranch'));
          });
        }
      }
    }

    // NPCs (48x48 living articulated townsfolk: idle breathing, blinking, artisan work cycles, organic strolling & facing nearby heroes!)
    for (const npc of this.snapshot.npcs) {
      const isBoard = npc.role === 'quest_board';
      const liveInfo = isBoard ? null : this.stepNpcLivePose(npc, selfPos, now, dtSec);
      const liveX = liveInfo ? liveInfo.x : npc.x;
      const liveY = liveInfo ? liveInfo.y : npc.y;
      if (liveX < minTileX - 2 || liveX > maxTileX + 2 || liveY < minTileY - 2 || liveY > maxTileY + 2) {
        continue;
      }
      const x = liveX * ts;
      const y = liveY * ts;
      const poseKey = liveInfo ? `${npc.sprite}:${liveInfo.pose}` : npc.sprite;
      const img = isBoard ? undefined : (this.atlas.npcs.get(poseKey) ?? this.atlas.npcs.get(npc.sprite));
      const facingLeft = liveInfo?.facingLeft ?? false;
      const roleIcon = getPixelIconCanvas(getNpcRoleIconKey(npc.role));
      const npcDrawSize = ts * 1.5;
      const npcDrawX = x - (npcDrawSize - ts) / 2;
      const npcDrawY = y + ts * 0.975 - npcDrawSize * (43.5 / 48);
      yItems.push({
        sortY: (liveY + 0.98) * ts,
        draw: () => {
          if (isBoard) {
            this.drawTownQuestBoard(ctx, npc, ts, now);
          } else {
            this.drawGroundedContactShadow(ctx, x + ts / 2, y + ts * 0.96, ts * 0.28);
            if (img) {
              const sharpNpc = this.sharp(img);
              ctx.save();
              if (facingLeft) {
                ctx.translate(npcDrawX + npcDrawSize, npcDrawY);
                ctx.scale(-1, 1);
                ctx.drawImage(sharpNpc, 0, 0, npcDrawSize, npcDrawSize);
              } else {
                ctx.drawImage(sharpNpc, npcDrawX, npcDrawY, npcDrawSize, npcDrawSize);
              }
              ctx.restore();
            }
            if (liveInfo && (liveInfo.pose === 'work0' || liveInfo.pose === 'work1')) {
              this.drawNpcAmbientWorkFx(
                ctx,
                npc.sprite,
                x + ts * 0.5,
                y + ts * 0.45,
                ts,
                now,
                facingLeft,
                liveInfo.pose === 'work1'
              );
            }
          }
        }
      });
      const questDetail = this.getEffectiveNpcMarker(npc);
      const isSpeakingNpc =
        this.activeDialogueSpeaker?.npcId === npc.id && this.activeDialogueSpeaker.speaker === 'npc';
      const labelY = Math.round(y - ts * (isBoard ? 0.68 : 0.24));
      labelDraws.push(() => {
        const resolvedLabelY = this.drawWorldLabel(
          ctx,
          npc.name,
          x + ts / 2,
          labelY,
          isBoard ? '#fde68a' : '#f5de98',
          roleIcon
        );
        if (isSpeakingNpc) {
          this.drawDialogueSpeechBubble(ctx, x + ts / 2, resolvedLabelY - 22, false, now);
        } else if (questDetail) {
          const bob = Math.sin(now / 280 + npc.x) * 3;
          const mx = x + ts / 2;
          const my = resolvedLabelY - (questDetail.storyLine === 'main' ? 21 : 19) + bob;
          this.drawQuestMarkerBadge(ctx, mx, my, questDetail, now, false);
        }
      });
    }

    // Determine closest live enemy in the player's current facing cone for the targeting chevron & Auto-Attack button
    const selfAim = this.getAimVector();
    const selfClassRange = computePlayerStats(this.self, this.snapshot?.serverTime).attackRange;
    const facingCandidate = findFacingTargetMonster(
      selfPos.x,
      selfPos.y,
      selfAim.aimX,
      selfAim.aimY,
      this.snapshot.monsters,
      selfClassRange
    );
    const nextCandidateId = facingCandidate?.id ?? null;
    if (nextCandidateId !== this.facingCandidateId) {
      this.facingCandidateId = nextCandidateId;
      this.onFacingCandidateChange?.(facingCandidate);
    }

    // Monsters (with expressive attack poses, directional facing, charge dust/speed lines & themed muzzle bursts!)
    const monsterServerNow = this.snapshot.serverTime + Math.min(80, Math.max(0, now - this.snapshotReceivedAt));
    for (const mon of this.snapshot.monsters) {
      const isCharging = mon.chargeState === 'charging';
      const isChargeWindup = mon.chargeState === 'windup';
      const isMeleeWindup = Boolean(mon.meleeWindupUntil && monsterServerNow < mon.meleeWindupUntil);
      const isRecovering = Boolean(mon.recoverUntil && monsterServerNow < mon.recoverUntil);
      const isHitStuttered = Boolean(mon.hitStutterUntil && monsterServerNow < mon.hitStutterUntil);
      const isStunned = Boolean(mon.stunnedUntil && monsterServerNow < mon.stunnedUntil);
      const prevVp = this.smoothPos.get(mon.id);
      const prevX = prevVp ? prevVp.x : mon.x;
      const prevY = prevVp ? prevVp.y : mon.y;
      const snappyInterp = isCharging || isHitStuttered || isStunned || monsterServerNow < (mon.hitAnimUntil ?? 0);
      const vp = this.getInterpolated(mon.id, mon.x, mon.y, snappyInterp ? dtSec * 2.5 : dtSec);
      const instantSpeed =
        isHitStuttered || isStunned
          ? 0
          : dtSec > 0.001
            ? Math.hypot(vp.x - prevX, vp.y - prevY) / dtSec
            : 0;
      const prevSmoothSpeed = this.monsterMoveSpeed.get(mon.id) ?? 0;
      const smoothSpeed = prevSmoothSpeed + (instantSpeed - prevSmoothSpeed) * Math.min(1, dtSec * 12);
      this.monsterMoveSpeed.set(mon.id, smoothSpeed);

      // Stamp persistent world-locked ground contact marks as monsters move across dirt or grass!
      const monStepDist = Math.hypot(vp.x - prevX, vp.y - prevY);
      if (!mon.isTrainingDummy && monStepDist > 0.0005 && !isCharging) {
        const nextDist = (this.monsterTrackDist.get(mon.id) ?? 0) + monStepDist;
        const decalStep = mon.sprite === 'slime' ? 0.22 : 0.44;
        if (nextDist >= decalStep) {
          this.monsterTrackDist.set(mon.id, nextDist - decalStep);
          const monTile = this.getTileAt(vp.x + 0.5, vp.y + 0.92);
          if (mon.sprite === 'slime') {
            this.groundDecals.push({
              x: vp.x + 0.5 + (Math.random() - 0.5) * 0.08,
              y: vp.y + 0.93 + (Math.random() - 0.5) * 0.05,
              kind: 'slime_ooze',
              angle: 0,
              color: 'rgba(52, 174, 88, 0.72)',
              highlight: '#d9ffe0',
              rx: 5.8 + Math.random() * 2.4,
              ry: 2.5 + Math.random() * 1.1,
              createdAt: now,
              durationMs: 3600
            });
          } else {
            const moveAng = Math.atan2(vp.y - prevY, vp.x - prevX);
            this.groundDecals.push({
              x: vp.x + 0.5 + (Math.random() - 0.5) * 0.14,
              y: vp.y + 0.94 + (Math.random() - 0.5) * 0.06,
              kind: 'track',
              angle: moveAng,
              color: monTile === 'grass' ? '#1c4420' : monTile === 'snow' ? '#7b98b8' : '#3d2817',
              rx: 2.2,
              ry: 1.4,
              createdAt: now,
              durationMs: 2400
            });
          }
          if (this.groundDecals.length > 180) {
            this.groundDecals.splice(0, this.groundDecals.length - 180);
          }
        } else {
          this.monsterTrackDist.set(mon.id, nextDist);
        }
      }

      const px = vp.x * ts;
      const py = vp.y * ts;
      const scale = mon.isWorldBoss ? 1.65 : mon.isBoss ? 1.45 : mon.isSuperior ? 1.34 : mon.isElite ? 1.15 : 1;
      const drawW = ts * scale;
      const drawH = ts * scale;
      const drawX = px + (ts - drawW) / 2;
      const drawY = py + (ts - drawH);
      const isTargeted = this.self.targetId === mon.id;
      const isActivelyAttacking = isTargeted && this.self.isAttacking;
      const isFacingCandidate = facingCandidate?.id === mon.id;
      const inClassRange = Math.hypot(vp.x - selfPos.x, vp.y - selfPos.y) <= selfClassRange;

      const attackAnimUntil = mon.attackAnimUntil ?? 0;
      const isAttackAnim = monsterServerNow < attackAnimUntil;
      const attackStyle = mon.attackStyle;
      const atkDx = mon.attackDirX ?? (mon.dir === 'left' ? -1 : mon.dir === 'right' ? 1 : 0);
      const atkDy = mon.attackDirY ?? (mon.dir === 'up' ? -1 : mon.dir === 'down' ? 1 : 0);

      // Track true 8-directional monster facing from live velocity or combat aim with angular hysteresis + smooth pivot turns!
      const monVx = dtSec > 0.001 ? (vp.x - prevX) / dtSec : 0;
      const monVy = dtSec > 0.001 ? (vp.y - prevY) / dtSec : 0;
      const combatAimOverride =
        isCharging || isChargeWindup || isMeleeWindup || isAttackAnim
          ? { x: atkDx, y: atkDy }
          : null;
      const prevMonFacing = this.monsterFacing8.get(mon.id);
      const monFacing = mon.isTrainingDummy
        ? { desired: 'S' as Facing8, visual: 'S' as Facing8, lastStepAtMs: now, lastVelX: 0, lastVelY: 0 }
        : updateEntityFacingTracker(prevMonFacing, monVx, monVy, mon.dir, now, {
            minMoveSpeed: 0.14,
            deadbandDeg: 8,
            smoothPivotMs: 52,
            overrideVec: combatAimOverride
          });
      this.monsterFacing8.set(mon.id, monFacing);
      const monView5 = facing8ToView5(monFacing.visual);
      const faceLeft = monView5.flipX;

      // Track actual tiles walked for articulated 4-frame monster stride (ZERO side-to-side waddle!)
      const prevWalkDist = this.monsterWalkDist.get(mon.id) ?? 0;
      const nextWalkDist = prevWalkDist + (mon.isTrainingDummy ? 0 : monStepDist);
      this.monsterWalkDist.set(mon.id, nextWalkDist);
      const isMonMoving = !mon.isTrainingDummy && smoothSpeed >= 0.18 && !isStunned && !isHitStuttered;
      const monWalkFrame = (Math.floor(nextWalkDist * 4.4) % 4) as MonsterWalkFrame;

      // Choose expressive pose sprite (5-view directional + articulated walk frames + special combat poses)
      const monSeed = mon.id.charCodeAt(mon.id.length - 1) * 0.73;
      const isSlimeCrawling = mon.sprite === 'slime' && !mon.isTrainingDummy && smoothSpeed >= 0.12 && !isMeleeWindup && !isAttackAnim && !isCharging && !isChargeWindup && !isStunned && !isHitStuttered;
      const slimeCrawlCycleMs = mon.targetPlayerId ? 1050 : 1450;
      const slimeCrawlPhase = ((now / slimeCrawlCycleMs + monSeed * 0.23) % 1 + 1) % 1;

      let spriteKey = mon.sprite;
      if (mon.sprite === 'boar' && isCharging) {
        spriteKey = 'boar_charge';
      } else if (
        mon.sprite === 'golem' &&
        (Boolean(mon.telegraph) || (isAttackAnim && attackStyle === 'slam'))
      ) {
        spriteKey = 'golem_slam';
      } else if (mon.sprite === 'slime') {
        if (isAttackAnim && attackStyle === 'melee') {
          spriteKey = 'slime_attack';
        } else if (isMeleeWindup || isChargeWindup) {
          spriteKey = 'slime_windup';
        } else if (isSlimeCrawling && monView5.view === 'side') {
          // 4-frame seamless liquid gooey roll on side profile
          const rollIdx = Math.floor(slimeCrawlPhase * 4) % 4;
          spriteKey =
            rollIdx === 0
              ? 'slime_crawl_0'
              : rollIdx === 1
                ? 'slime_crawl_1'
                : rollIdx === 2
                  ? 'slime_crawl_2'
                  : 'slime_crawl_3';
        } else if (mon.combatStance === 'ready' && !isRecovering && !isStunned && monView5.view === 'side') {
          spriteKey = 'slime_stance';
        } else {
          spriteKey = 'slime';
        }
      } else if (
        (isAttackAnim || isMeleeWindup || Boolean(mon.telegraph)) &&
        this.atlas.monsters.has(`${mon.sprite}_attack`)
      ) {
        spriteKey = `${mon.sprite}_attack`;
      }
      const slimeDirFrame = (Math.floor(slimeCrawlPhase * 4) % 4) as MonsterWalkFrame;
      const effWalkFrame = mon.sprite === 'slime' ? slimeDirFrame : monWalkFrame;
      const effMoving = mon.sprite === 'slime' ? isSlimeCrawling : isMonMoving;
      const img = getDirectionalMonsterSprite(
        this.atlas.monsters,
        spriteKey,
        mon.sprite,
        monView5.view,
        effWalkFrame,
        effMoving
      );
      const hitFlashImg = getDirectionalMonsterHitFlash(
        this.atlas.monsters,
        this.atlas.monsterHitFlashes,
        spriteKey,
        mon.sprite,
        monView5.view,
        effWalkFrame,
        effMoving
      );

      // Compute dynamic animation offset, squash-and-stretch, bottom-pinned rolling shear, shadow scale & tilt
      let offsetX = 0;
      let offsetY = 0;
      let scaleX = 1;
      let scaleY = 1;
      let shadowScale = 1;
      let tiltRad = 0;
      let skewX = 0;
      let muzzleAlpha = 0;

      const isFloatingMonster = !mon.isTrainingDummy && isFloatingMonsterSprite(mon.sprite);

      if (!mon.isTrainingDummy) {
        if (mon.sprite === 'slime') {
          if (smoothSpeed >= 0.12) {
            // Smooth Continuous Gooey Liquid Roll (heavy tumbling honey-drop wave over a flat glued wet belly — ZERO inching, ZERO hovering!)
            const tau = slimeCrawlPhase * Math.PI * 2;
            const rollWave = Math.sin(tau);
            const crestWave = Math.cos(tau);
            offsetY = 0;
            // Apply lateral rolling shear only on side/diagonal views so North/South jelly moves straight cleanly
            skewX = monView5.view === 'down' || monView5.view === 'up' ? 0 : -0.12 - rollWave * 0.08;
            scaleX = 1.04 - crestWave * 0.06;
            scaleY = 0.96 + crestWave * 0.06;
            shadowScale = 1.04 - crestWave * 0.045;
            if (Math.random() < 0.06) {
              const stepMag = Math.hypot(vp.x - prevX, vp.y - prevY);
              const mvX = stepMag > 0.0005 ? (vp.x - prevX) / stepMag : faceLeft ? -1 : 1;
              const mvY = stepMag > 0.0005 ? (vp.y - prevY) / stepMag : 0;
              this.trails.push({
                x: vp.x + 0.5 - mvX * 0.28 + (Math.random() - 0.5) * 0.12,
                y: vp.y + 0.92 - mvY * 0.12 + (Math.random() - 0.5) * 0.05,
                vx: 0,
                vy: 0,
                size: 2.5,
                color: 'rgba(82, 214, 114, 0.5)',
                createdAt: now,
                durationMs: 680
              });
            }
          } else if (mon.combatStance === 'ready') {
            const stancePulse = Math.sin(now / 360 + monSeed);
            offsetY = 0;
            scaleX = 1.04 + stancePulse * 0.04;
            scaleY = 0.96 - stancePulse * 0.04;
            skewX = monView5.view === 'down' || monView5.view === 'up' ? 0 : -0.03;
            shadowScale = 1.07 + stancePulse * 0.03;
          } else {
            const breath = Math.sin(now / 540 + monSeed);
            offsetY = 0;
            scaleX = 1.02 + breath * 0.04;
            scaleY = 0.98 - breath * 0.04;
            shadowScale = 1.02 + breath * 0.03;
          }
        } else if (isFloatingMonster) {
          // Winged & levitating monsters (Imps, Djinns, Wyrms, Archlich) hover smoothly above their ground shadow
          const hoverWave = Math.sin(now / (smoothSpeed >= 0.4 ? 210 : 340) + monSeed);
          offsetY = -4.5 + hoverWave * 2.5;
          shadowScale = 0.86 - hoverWave * 0.08;
          tiltRad = 0;
        } else if (isMonMoving) {
          // Articulated grounded 4-frame monster stride handles footfalls cleanly with ZERO tilt-waddling!
          offsetY = 0;
          tiltRad = 0;
          scaleX = 1;
          scaleY = 1;
        } else {
          // Grounded calm standing breathing anchored flush at the feet!
          const breath = Math.sin(now / 540 + monSeed);
          offsetY = 0;
          tiltRad = 0;
          scaleX = 1 + breath * 0.018;
          scaleY = 1 - breath * 0.018;
        }
      }

      if (isChargeWindup) {
        const windupProgress = Math.min(
          1,
          Math.max(
            0,
            (monsterServerNow - (mon.chargeStartedAt ?? monsterServerNow)) /
              Math.max(1, (mon.chargeWindupUntil ?? monsterServerNow + 1) - (mon.chargeStartedAt ?? monsterServerNow))
          )
        );
        if (mon.sprite === 'slime') {
          // High-tier Slime Pounce windup (saved for evolved/boss slimes)
          offsetX = Math.sin(now * 0.095) * (1.2 + windupProgress * 1.8);
          offsetY = 2.0 * windupProgress;
          scaleX = 1.12 + windupProgress * 0.24;
          scaleY = 0.88 - windupProgress * 0.24;
          shadowScale = 1.12 + windupProgress * 0.22;
          tiltRad = 0;
          skewX = 0.16 * windupProgress;
          if (Math.random() < 0.34) {
            this.trails.push({
              x: vp.x + 0.5 + (Math.random() - 0.5) * 0.55,
              y: vp.y + 0.78,
              vx: (Math.random() - 0.5) * 0.4,
              vy: -0.6 - Math.random() * 0.45,
              size: 3.0,
              color: Math.random() < 0.5 ? '#86efac' : '#4ade80',
              createdAt: now,
              durationMs: 320
            });
          }
        } else {
          // Tense crouch + rapid snorting shake + kicking hoof dust!
          offsetX = Math.sin(now * 0.075) * (1.8 + windupProgress * 1.4);
          offsetY = 2.2;
          scaleX = 1.08 + windupProgress * 0.06;
          scaleY = 0.92 - windupProgress * 0.06;
          shadowScale = scaleX;
          if (Math.random() < 0.25) {
            this.trails.push({
              x: vp.x + 0.5 - atkDx * 0.35 + (Math.random() - 0.5) * 0.25,
              y: vp.y + 0.85,
              vx: -atkDx * 0.45 + (Math.random() - 0.5) * 0.25,
              vy: -0.35,
              size: 3.4,
              color: 'rgba(214, 184, 134, 0.8)',
              createdAt: now,
              durationMs: 360
            });
          }
        }
      } else if (isCharging) {
        if (mon.sprite === 'slime') {
          const leapP = Math.min(
            1,
            Math.max(0, (monsterServerNow - (mon.chargeWindupUntil ?? monsterServerNow)) / 460)
          );
          const arc = Math.sin(leapP * Math.PI);
          offsetY = -arc * 16;
          scaleX = 0.88 + (1 - arc) * 0.2;
          scaleY = 1.2 - (1 - arc) * 0.16;
          tiltRad = (faceLeft ? -1 : 1) * (0.28 - leapP * 0.5);
          shadowScale = Math.max(0.45, 1 - arc * 0.46);
          if (Math.random() < 0.65) {
            this.trails.push({
              x: vp.x + 0.5 - atkDx * 0.25 + (Math.random() - 0.5) * 0.25,
              y: vp.y + 0.65 - arc * 0.35,
              vx: -atkDx * 0.65 + (Math.random() - 0.5) * 0.35,
              vy: -0.25 + Math.random() * 0.4,
              size: 3.6,
              color: Math.random() < 0.5 ? '#4ade80' : '#bbf7d0',
              createdAt: now,
              durationMs: 360
            });
          }
        } else {
          // Low galloping charge + heavy dust cloud trail!
          offsetY = Math.abs(Math.sin(now * 0.045)) * -3.5;
          scaleX = 1.15;
          scaleY = 0.89;
          shadowScale = scaleX;
          tiltRad = faceLeft ? -0.11 : 0.11;
          if (Math.random() < 0.65) {
            this.trails.push({
              x: vp.x + 0.5 - atkDx * 0.35 + (Math.random() - 0.5) * 0.2,
              y: vp.y + 0.86,
              vx: -atkDx * 0.55 + (Math.random() - 0.5) * 0.3,
              vy: -0.4,
              size: 4.4,
              color: 'rgba(218, 188, 140, 0.85)',
              createdAt: now,
              durationMs: 420
            });
          }
        }
      } else if (isMeleeWindup) {
        // Reusable telegraphed close-range melee windup (coil back & shudder before snap strike!)
        const wStart = mon.meleeWindupStartedAt ?? monsterServerNow;
        const wEnd = mon.meleeWindupUntil ?? monsterServerNow + 1;
        const wp = Math.min(1, Math.max(0, (monsterServerNow - wStart) / Math.max(1, wEnd - wStart)));
        if (mon.sprite === 'slime') {
          // Grounded coil back: pulls jelly mass backward low against the dirt with tense tremor!
          offsetX = -atkDx * wp * 4.2 + Math.sin(now * 0.085) * wp * 1.1;
          offsetY = -atkDy * wp * 1.4 + wp * 1.0;
          scaleX = 1.04 + wp * 0.16;
          scaleY = 0.96 - wp * 0.15;
          skewX = 0.24 * wp; // draws top backward like a loaded spring!
          shadowScale = 1.06 + wp * 0.14;
          tiltRad = 0;
        } else {
          offsetX = -atkDx * wp * 4.5 + Math.sin(now * 0.08) * wp * 1.1;
          offsetY = -atkDy * wp * 2.5 - wp * 1.5;
          scaleX = 1 - wp * 0.06;
          scaleY = 1 + wp * 0.08;
          tiltRad = (faceLeft ? 0.2 : -0.2) * wp;
        }
      } else if (mon.telegraph) {
        // Seismic / Abyssal Slam windup heave!
        const slamProg = Math.min(
          1,
          Math.max(0, (monsterServerNow - mon.telegraph.startedAt) / Math.max(1, mon.telegraph.triggersAt - mon.telegraph.startedAt))
        );
        offsetX = Math.sin(now * 0.06) * (1.2 + slamProg * 1.3);
        offsetY = -slamProg * 7.5;
        scaleX = 1 - slamProg * 0.06;
        scaleY = 1 + slamProg * 0.1;
      } else if (isAttackAnim && attackStyle === 'melee') {
        // Heavy grounded forward goo-lunge for slimes / crisp forward lunge for others!
        const rem = Math.max(0, attackAnimUntil - monsterServerNow);
        const t = Math.min(1, Math.max(0, 1 - rem / 320));
        const punch = Math.sin(t * Math.PI);
        if (mon.sprite === 'slime') {
          offsetX = atkDx * punch * 9.0;
          offsetY = atkDy * punch * 5.2;
          scaleX = 1.06 + punch * 0.14;
          scaleY = 0.94 - punch * 0.1;
          skewX = -0.3 * punch; // leans heavy forward into the goo slam while hugging the ground!
          shadowScale = 1.08 + punch * 0.1;
          tiltRad = 0;
        } else {
          offsetX = atkDx * punch * 9.5;
          offsetY = atkDy * punch * 6.5 - punch * 2.5;
          scaleX = 1 + punch * 0.14;
          scaleY = 1 - punch * 0.08;
          shadowScale = scaleX;
          tiltRad = (faceLeft ? -0.18 : 0.18) * punch;
        }
      } else if (isAttackAnim && attackStyle === 'ranged') {
        // Puff-up & cast recoil + themed muzzle flash!
        const rem = Math.max(0, attackAnimUntil - monsterServerNow);
        const t = Math.min(1, Math.max(0, 1 - rem / 280));
        const recoil = Math.sin(t * Math.PI);
        offsetX = -atkDx * recoil * 3.2;
        offsetY = -atkDy * recoil * 2.0;
        scaleX = 1 + recoil * 0.15;
        scaleY = 1 - recoil * 0.12;
        if (t < 0.62) {
          muzzleAlpha = 1 - t / 0.62;
        }
      } else if (isAttackAnim && attackStyle === 'slam') {
        // Heavy ground-crash squash!
        const rem = Math.max(0, attackAnimUntil - monsterServerNow);
        const t = Math.min(1, Math.max(0, 1 - rem / 340));
        const crash = Math.sin(t * Math.PI);
        offsetY = crash * 3.5;
        scaleX = 1 + crash * 0.22;
        scaleY = 1 - crash * 0.2;
      } else if (isRecovering) {
        // Committed post-attack recovery stance wobble (clearly signals: YOUR TURN in the trading sequence!)
        const recRem = Math.max(0, (mon.recoverUntil ?? 0) - monsterServerNow);
        const recWobble = Math.sin(now * 0.024) * Math.min(1, recRem / 480);
        offsetY = 0.8;
        scaleX = 1.1 + recWobble * 0.06;
        scaleY = 0.9 - recWobble * 0.06;
        skewX = recWobble * 0.08;
        shadowScale = 1.1;
        tiltRad = mon.sprite === 'slime' ? 0 : recWobble * 0.06;
      }

      // Expressive Hit / Flinch & Big-Crit Stagger Animations!
      const hitAnimUntil = mon.hitAnimUntil ?? 0;
      const hitRem = Math.max(0, hitAnimUntil - monsterServerNow);
      const isHitAnim = hitRem > 0;
      const isStaggered = monsterServerNow < (mon.staggeredUntil ?? 0);
      const isTaunted = Boolean(mon.tauntedById) && monsterServerNow < (mon.tauntUntil ?? 0);
      let hitFlashAlpha = 0;

      if (isHitAnim) {
        const heavy = Boolean(mon.hitHeavy);
        const hitDur = heavy ? 380 : 240;
        const p = Math.min(1, Math.max(0, 1 - hitRem / hitDur));
        const decay = (1 - p) * (1 - p);
        const hdx = mon.hitDirX ?? 0;
        const hdy = mon.hitDirY ?? 0;

        // Bright crisp white hit-flash on the first ~120ms of impact
        if (p < 0.48) {
          hitFlashAlpha = (1 - p / 0.48) * (heavy ? 0.88 : 0.68);
        }

        if (mon.sprite === 'slime') {
          // Slime flinch: juicy gelatinous squash-and-stretch wobble + knock jiggle!
          const wobble = Math.cos(p * Math.PI * 3.2) * (1 - p);
          const amp = heavy ? 0.34 : 0.25;
          scaleX *= 1 + amp * wobble;
          scaleY *= 1 - amp * 0.88 * wobble;
          offsetX += hdx * decay * (heavy ? 8.5 : 5.5);
          offsetY += hdy * decay * 3.0 + Math.max(0, wobble) * 2.4;
          if (heavy && p < 0.3 && Math.random() < 0.45) {
            this.trails.push({
              x: vp.x + 0.5 + (Math.random() - 0.5) * 0.4,
              y: vp.y + 0.55,
              vx: hdx * 1.4 + (Math.random() - 0.5) * 1.2,
              vy: -1.1 - Math.random() * 0.8,
              size: 3.4,
              color: '#7be888',
              createdAt: now,
              durationMs: 320
            });
          }
        } else if (mon.isTrainingDummy) {
          // Training Golem springy pendulum tilt around its wooden stand!
          const swing = Math.sin(p * Math.PI * 3.2) * (1 - p);
          const dirSign = hdx >= 0 ? 1 : -1;
          tiltRad += dirSign * swing * (heavy ? 0.34 : 0.24);
          offsetX += hdx * decay * 3.0;
        } else {
          // Humanoids, skeletons, orcs, knights, beasts: crisp directional knockback recoil + stagger shudder!
          const recoilPx = (heavy ? 9.5 : 5.8) * decay;
          const jitter = Math.sin(now * 0.14) * (heavy ? 2.1 : 1.1) * decay;
          offsetX += hdx * recoilPx + jitter;
          offsetY += hdy * recoilPx * 0.6 - Math.sin(p * Math.PI) * (heavy ? 3.2 : 1.6);
          const leanSign = hdx !== 0 ? Math.sign(hdx) : faceLeft ? 1 : -1;
          tiltRad += leanSign * (heavy ? 0.24 : 0.14) * decay;
          scaleX *= 1 + (heavy ? 0.13 : 0.08) * decay;
          scaleY *= 1 - (heavy ? 0.12 : 0.07) * decay;
        }
        // Ground scuff dust puffs when a solid melee blow shoves the monster backward!
        if (isHitStuttered && !mon.isTrainingDummy && p < 0.45 && Math.random() < 0.5) {
          this.trails.push({
            x: vp.x + 0.5 - hdx * 0.28 + (Math.random() - 0.5) * 0.22,
            y: vp.y + 0.86,
            vx: -hdx * 0.55 + (Math.random() - 0.5) * 0.28,
            vy: -0.25 - Math.random() * 0.2,
            size: heavy ? 3.4 : 2.6,
            color: mon.sprite === 'slime' ? 'rgba(134, 239, 172, 0.72)' : 'rgba(214, 184, 134, 0.82)',
            createdAt: now,
            durationMs: 260
          });
        }
      } else if (isStunned) {
        // Hard-stunned dazed wobble after a high-damage crit!
        offsetX += Math.sin(now * 0.068) * 2.2;
        offsetY += 1.2;
        scaleX *= 1.07;
        scaleY *= 0.93;
        tiltRad += Math.sin(now * 0.036) * 0.11;
      } else if (isStaggered) {
        // Dazed shudder while attack is delayed by a big crit or Shield-Block Parry!
        offsetX += Math.sin(now * 0.055) * 1.5;
        tiltRad += Math.sin(now * 0.03) * 0.07;
      }

      yItems.push({
        sortY: (vp.y + 0.98) * ts,
        draw: () => {
          // Diablo Elite Champion / Treasure Goblin / OSRS Superior Slayer / World Boss outer prestige aura rings
          if (mon.isWorldBoss || mon.isSuperior || mon.isElite || mon.isTreasureGoblin) {
            const auraPulse = 0.56 + 0.32 * Math.sin(now / 160 + mon.x * 2);
            const auraColor = mon.isWorldBoss
              ? '#facc15'
              : mon.isSuperior
                ? '#e879f9'
                : mon.isTreasureGoblin
                  ? '#facc15'
                  : mon.isBoss
                    ? '#f59e0b'
                    : '#fbbf24';
            const rx = mon.isWorldBoss ? ts * 0.88 : mon.isBoss ? ts * 0.72 : mon.isSuperior ? ts * 0.64 : ts * 0.54;
            ctx.save();
            ctx.globalAlpha = auraPulse;
            ctx.strokeStyle = auraColor;
            ctx.lineWidth = mon.isWorldBoss ? 3.4 : mon.isBoss || mon.isSuperior ? 2.8 : 2.2;
            ctx.beginPath();
            ctx.ellipse(px + ts / 2, py + ts - 3, rx, rx * 0.48, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = `${auraColor}24`;
            ctx.fill();
            ctx.restore();
          }

          // Grounded Aggro Status Indicator under combat monsters:
          // Calm unaggroed mobs stay natural on the ground (super faint cool rim) so they never look like they're hovering on neon saucers;
          // Aggroed mobs show a crisp, slim grounded ring tucked cleanly around their contact shadow!
          const aggroBaseR = mon.isWorldBoss ? ts * 0.68 : mon.isBoss ? ts * 0.54 : mon.isSuperior ? ts * 0.48 : ts * 0.42;
          if (!mon.isTrainingDummy && !mon.isTreasureGoblin) {
            const isAggroSelf = Boolean(mon.targetPlayerId) && mon.targetPlayerId === this.self?.id;
            const isAggroOther = Boolean(mon.targetPlayerId) && mon.targetPlayerId !== this.self?.id;
            if (isAggroSelf || isAggroOther || this.colorblindMode) {
              const ringR = isAggroSelf
                ? aggroBaseR + Math.sin(now / 150) * 1.1
                : isAggroOther
                  ? aggroBaseR + Math.sin(now / 190) * 0.8
                  : aggroBaseR;
              const ringCy = py + ts - 1;
              const ringCx = px + ts / 2;

              ctx.save();
              ctx.beginPath();
              ctx.ellipse(ringCx, ringCy, ringR, ringR * 0.44, 0, 0, Math.PI * 2);
              if (this.colorblindMode) {
                ctx.fillStyle = isAggroSelf
                  ? 'rgba(213, 94, 0, 0.16)'
                  : isAggroOther
                    ? 'rgba(0, 114, 178, 0.14)'
                    : 'rgba(204, 214, 226, 0.04)';
                ctx.fill();
                ctx.strokeStyle = isAggroSelf
                  ? 'rgba(230, 159, 0, 0.88)'
                  : isAggroOther
                    ? 'rgba(86, 180, 233, 0.82)'
                    : 'rgba(204, 214, 226, 0.32)';
                ctx.lineWidth = isAggroSelf ? 2.0 : isAggroOther ? 1.8 : 1.2;
                ctx.stroke();
              } else {
                ctx.fillStyle = isAggroSelf
                  ? 'rgba(239, 68, 68, 0.13)'
                  : 'rgba(249, 115, 22, 0.10)';
                ctx.fill();
                ctx.strokeStyle = isAggroSelf
                  ? 'rgba(239, 68, 68, 0.78)'
                  : 'rgba(249, 115, 22, 0.72)';
                ctx.lineWidth = isAggroSelf ? 1.9 : 1.6;
                ctx.stroke();
              }
              ctx.restore();
            }
          }

          // Glowing amber Knight Provoke ring when taunted!
          if (isTaunted) {
            const tr = aggroBaseR + 4 + Math.sin(now / 130) * 1.6;
            ctx.save();
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.94)';
            ctx.lineWidth = 2.2;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.ellipse(px + ts / 2, py + ts - 1, tr, tr * 0.45, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          // Outer golden-ivory target selection ring (distinct from inner aggro status color!)
          if (isTargeted) {
            const r = aggroBaseR + 4.5 + Math.sin(now / 150) * 1.2;
            ctx.save();
            ctx.setLineDash([6, 4]);
            ctx.beginPath();
            ctx.ellipse(px + ts / 2, py + ts - 1, r, r * 0.45, 0, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(18, 12, 6, 0.48)';
            ctx.lineWidth = 3.2;
            ctx.stroke();
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 1.8;
            ctx.stroke();
            ctx.restore();
          }
          const monMetrics = getSpriteGroundMetrics(img);
          const groundY = Math.round(py + ts * 0.96);
          const anchorX = drawX + drawW / 2 + offsetX;
          const anchorY = groundY + offsetY;
          const spriteBottomOffsetPx = -monMetrics.bottomFrac * drawH;
          const groundedHalfW = Math.max(
            ts * 0.2,
            Math.round(drawW * monMetrics.baseHalfWFrac * scaleX * shadowScale)
          );

          if (mon.sprite === 'slime') {
            // Sync slime ground contact directly to its actual pixel belly center per frame & facing!
            const rawFrameShiftPx =
              spriteKey === 'slime_crawl_0'
                ? -0.6
                : spriteKey === 'slime_crawl_2'
                  ? 1.4
                  : spriteKey === 'slime_windup'
                    ? -2.0
                    : spriteKey === 'slime_attack'
                      ? 2.2
                      : 0;
            const bellyShiftPx = (faceLeft ? -rawFrameShiftPx : rawFrameShiftPx) * (drawW / 32);
            const isAirbornePounce = isCharging && offsetY < -2.5;
            const baseX = anchorX + bellyShiftPx;
            const baseY = isAirbornePounce ? groundY : anchorY;
            const baseRx = (drawW * 0.42) * scaleX * shadowScale * (isAirbornePounce ? 0.78 : 1);
            const baseRy = Math.max(1.8, baseRx * (isAirbornePounce ? 0.24 : 0.16));

            ctx.save();
            // 1. Tight flat ambient ground occlusion tucked flush underneath the belly (never hanging far below!)
            ctx.fillStyle = 'rgba(10, 22, 12, 0.30)';
            ctx.beginPath();
            ctx.ellipse(baseX, baseY + 0.6, baseRx * 1.04, baseRy * 1.12, 0, 0, Math.PI * 2);
            ctx.fill();

            // 2. Translucent wet-emerald suction meniscus pool spreading flush across the earth when grounded!
            if (!isAirbornePounce) {
              ctx.fillStyle = 'rgba(34, 146, 68, 0.36)';
              ctx.beginPath();
              ctx.ellipse(baseX, baseY + 0.3, baseRx * 1.0, baseRy * 0.92, 0, 0, Math.PI * 2);
              ctx.fill();

              // Tight dark-emerald contact crease directly where jelly presses onto dirt/grass!
              ctx.fillStyle = 'rgba(10, 32, 16, 0.56)';
              ctx.fillRect(Math.round(baseX - baseRx * 0.86), Math.round(baseY - 1), Math.round(baseRx * 1.72), 2);
            }
            ctx.restore();
          } else if (isFloatingMonster) {
            // Detached soft drop-shadow directly on the ground underneath genuinely flying/levitating monsters!
            this.drawShadow(
              ctx,
              px + ts / 2 + offsetX * 0.65,
              groundY,
              (mon.isWorldBoss ? ts * 0.56 : mon.isBoss ? ts * 0.46 : ts * 0.32) * shadowScale
            );
          } else {
            // Razor-tight sole/paw contact crease directly beneath grounded beasts & humanoids!
            this.drawGroundedContactShadow(ctx, anchorX, groundY, groundedHalfW);
          }

          // Speed lines trailing behind a charging boar or leaping slime!
          if (isCharging) {
            const cx = px + ts / 2;
            const cy = py + ts * 0.55 + offsetY * 0.5;
            const ang = Math.atan2(atkDy, atkDx);
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(ang);
            ctx.strokeStyle =
              mon.sprite === 'slime' ? 'rgba(134, 239, 172, 0.78)' : 'rgba(255, 224, 150, 0.72)';
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            for (const ly of [-11, -3, 6, 12]) {
              const jitter = ((now * 0.08 + Math.abs(ly) * 5) % 10) - 5;
              ctx.beginPath();
              ctx.moveTo(-ts * 0.35 + jitter, ly);
              ctx.lineTo(-ts * 0.82 + jitter, ly);
              ctx.stroke();
            }
            ctx.restore();
          }

          // Draw monster sprite anchored at exact lowest solid pixel with flip, rolling shear, squash-stretch, flinch & white impact flash!
          ctx.save();
          ctx.translate(anchorX, anchorY);
          if (tiltRad !== 0) ctx.rotate(tiltRad);
          if (faceLeft) ctx.scale(-1, 1);
          if (skewX !== 0) ctx.transform(1, 0, skewX, 1, 0, 0);
          ctx.scale(scaleX, scaleY);
          ctx.drawImage(this.sharp(img), -drawW / 2, spriteBottomOffsetPx, drawW, drawH);
          if (hitFlashAlpha > 0.03 && hitFlashImg) {
            ctx.globalAlpha = hitFlashAlpha;
            ctx.drawImage(this.sharp(hitFlashImg), -drawW / 2, spriteBottomOffsetPx, drawW, drawH);
          }
          ctx.restore();

          // Foreground ground integration: grass blades tuck gently OVER the bottom rim on grass; terrain grit/ooze beads cling on dirt/stone!
          if (!mon.isTrainingDummy && !isFloatingMonster && offsetY >= -1.5) {
            const underTile = this.getTileAt(vp.x + 0.5, vp.y + 0.92);
            if (mon.sprite === 'slime' && underTile !== 'grass') {
              const pxU = Math.max(1.5, Math.round(ts / 24));
              ctx.save();
              ctx.fillStyle = 'rgba(46, 168, 82, 0.55)';
              ctx.fillRect(Math.round(anchorX - drawW * 0.34 * scaleX), Math.round(anchorY - pxU * 1.4), pxU * 2, pxU);
              ctx.fillRect(Math.round(anchorX + drawW * 0.24 * scaleX), Math.round(anchorY - pxU * 1.2), pxU * 2, pxU);
              ctx.fillStyle = 'rgba(217, 255, 224, 0.55)';
              ctx.fillRect(Math.round(anchorX - drawW * 0.12), Math.round(anchorY - pxU * 1.5), pxU, pxU * 0.8);
              ctx.restore();
            } else {
              this.drawGroundEmbeddingDetail(
                ctx,
                anchorX,
                anchorY,
                mon.sprite === 'slime' ? Math.round(drawW * 0.42 * scaleX) : groundedHalfW,
                underTile,
                monSeed * 19
              );
            }
          }

          // Orbiting golden Stun / Stagger stars above head!
          if (isStunned || isStaggered) {
            const headCx = px + ts / 2 + offsetX * 0.5;
            const headCy = drawY + 2 + offsetY * 0.4;
            const starCount = isStunned ? 3 : 2;
            const orbitRx = drawW * (isStunned ? 0.39 : 0.34);
            const orbitRy = drawW * (isStunned ? 0.15 : 0.13);
            ctx.save();
            if (isStunned) {
              ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.ellipse(headCx, headCy, orbitRx, orbitRy, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            for (let s = 0; s < starCount; s++) {
              const ang = now * (isStunned ? 0.011 : 0.0085) + (s * Math.PI * 2) / starCount;
              const sx = headCx + Math.cos(ang) * orbitRx;
              const sy = headCy + Math.sin(ang) * orbitRy;
              ctx.fillStyle = s % 2 === 0 ? '#fde047' : '#fb923c';
              if (isStunned) {
                ctx.fillRect(Math.round(sx - 3), Math.round(sy - 1), 6, 2);
                ctx.fillRect(Math.round(sx - 1), Math.round(sy - 3), 2, 6);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(Math.round(sx - 1), Math.round(sy - 1), 2, 2);
              } else {
                ctx.fillRect(Math.round(sx - 2), Math.round(sy - 0.5), 4, 1.5);
                ctx.fillRect(Math.round(sx - 0.5), Math.round(sy - 2), 1.5, 4);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(Math.round(sx - 0.5), Math.round(sy - 0.5), 1.5, 1.5);
              }
            }
            ctx.restore();
          }

          // Shielded Elite arcane barrier bubble
          if ((mon.eliteShieldHp ?? 0) > 0) {
            ctx.save();
            ctx.strokeStyle = '#c084fc';
            ctx.fillStyle = 'rgba(192, 132, 252, 0.14)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(px + ts / 2 + offsetX, drawY + drawH * 0.52 + offsetY, drawW * 0.52, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          // Boss Phase 2 enrage aura ring + rising golden flame sparks
          if ((mon.bossPhase ?? 1) >= 2) {
            const p2Pulse = 0.55 + 0.45 * Math.sin(now / 150 + monSeed);
            const feetCx = px + ts / 2 + offsetX * 0.4;
            const feetCy = py + ts * 0.88;
            ctx.save();
            ctx.strokeStyle = `rgba(251, 146, 60, ${(0.55 + p2Pulse * 0.35).toFixed(2)})`;
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.ellipse(feetCx, feetCy, drawW * (0.48 + p2Pulse * 0.06), drawW * 0.21, 0, 0, Math.PI * 2);
            ctx.stroke();
            for (let s = 0; s < 4; s++) {
              const ph = ((now / 900 + s * 0.25 + monSeed * 0.1) % 1);
              const sx = feetCx + Math.cos(s * 1.7 + ph * 4) * drawW * 0.36;
              const sy = feetCy - ph * drawH * 0.85;
              ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.9;
              ctx.fillStyle = s % 2 === 0 ? '#fde047' : '#f97316';
              ctx.fillRect(Math.round(sx - 1.5), Math.round(sy - 1.5), 3, 3);
            }
            ctx.restore();
          }

          // Active combat status VFX (Chill, Burn, Poison, Bleed, Exposed, Vulnerable)
          const monBodyCx = px + ts / 2 + offsetX * 0.5;
          const monBodyCy = drawY + drawH * 0.52 + offsetY * 0.5;
          if ((mon.chilledUntil ?? 0) > monsterServerNow) {
            ctx.save();
            ctx.strokeStyle = 'rgba(103, 232, 249, 0.78)';
            ctx.lineWidth = 1.8;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.ellipse(monBodyCx, py + ts * 0.86, drawW * 0.38, drawW * 0.16, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = '#e0f2fe';
            for (let f = 0; f < 3; f++) {
              const ang = now * 0.004 + (f * Math.PI * 2) / 3;
              const fx = monBodyCx + Math.cos(ang) * drawW * 0.36;
              const fy = monBodyCy + Math.sin(ang) * drawH * 0.22;
              ctx.fillRect(Math.round(fx - 1.5), Math.round(fy - 1.5), 3, 3);
            }
            ctx.restore();
          }
          if ((mon.burningUntil ?? 0) > monsterServerNow) {
            ctx.save();
            for (let b = 0; b < 3; b++) {
              const ph = ((now / 650 + b * 0.33 + monSeed * 0.2) % 1);
              const bx = monBodyCx + Math.sin(ph * 6 + b * 2.1) * drawW * 0.26;
              const by = drawY + drawH * 0.78 - ph * drawH * 0.65;
              ctx.globalAlpha = (1 - ph) * 0.92;
              ctx.fillStyle = b === 0 ? '#fef08a' : '#fb923c';
              ctx.fillRect(Math.round(bx - 1.5), Math.round(by - 2), 3, 4);
            }
            ctx.restore();
          }
          if ((mon.poisonedUntil ?? 0) > monsterServerNow) {
            ctx.save();
            for (let p = 0; p < 3; p++) {
              const ph = ((now / 820 + p * 0.33 + monSeed * 0.4) % 1);
              const gx = monBodyCx + Math.cos(ph * 5 + p * 2.3) * drawW * 0.28;
              const gy = drawY + drawH * 0.72 - ph * drawH * 0.56;
              ctx.globalAlpha = (1 - ph) * 0.88;
              ctx.fillStyle = p % 2 === 0 ? '#4ade80' : '#a3e635';
              ctx.beginPath();
              ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
          if ((mon.bleedingUntil ?? 0) > monsterServerNow) {
            ctx.save();
            for (let d = 0; d < 3; d++) {
              const ph = ((now / 700 + d * 0.33 + monSeed * 0.3) % 1);
              const dx = monBodyCx + (d - 1) * drawW * 0.18;
              const dy = drawY + drawH * 0.36 + ph * drawH * 0.48;
              ctx.globalAlpha = (1 - ph) * 0.92;
              ctx.fillStyle = d === 1 ? '#fb7185' : '#dc2626';
              ctx.fillRect(Math.round(dx - 1), Math.round(dy - 1.5), 2.5, 4);
            }
            ctx.restore();
          }
          if ((mon.exposedUntil ?? 0) > monsterServerNow) {
            const retY = drawY - 12 + Math.sin(now / 190) * 1.5;
            ctx.save();
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(monBodyCx, retY, 5.5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(monBodyCx - 8, retY);
            ctx.lineTo(monBodyCx - 3, retY);
            ctx.moveTo(monBodyCx + 3, retY);
            ctx.lineTo(monBodyCx + 8, retY);
            ctx.moveTo(monBodyCx, retY - 8);
            ctx.lineTo(monBodyCx, retY - 3);
            ctx.moveTo(monBodyCx, retY + 3);
            ctx.lineTo(monBodyCx, retY + 8);
            ctx.stroke();
            ctx.restore();
          }
          if ((mon.vulnerableUntil ?? 0) > monsterServerNow) {
            const vPulse = 0.55 + 0.45 * Math.sin(now / 140);
            ctx.save();
            ctx.strokeStyle = `rgba(56, 189, 248, ${(0.55 + vPulse * 0.38).toFixed(2)})`;
            ctx.lineWidth = 2.1;
            ctx.setLineDash([6, 4]);
            ctx.beginPath();
            ctx.arc(monBodyCx, monBodyCy, drawW * 0.48, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
          }

          // Themed muzzle cast burst for ranged shooters (Spider silk pop, Slime acid splash, Imp ember flare, etc.)
          if (muzzleAlpha > 0.05) {
            const mx = px + ts / 2 + atkDx * ts * 0.46;
            const my = py + ts * 0.54 + atkDy * ts * 0.42;
            ctx.save();
            ctx.globalAlpha = muzzleAlpha * 0.92;
            ctx.translate(mx, my);
            if (mon.sprite === 'spider') {
              // Crisp white radial silk web puff!
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 1.6;
              const r = ts * (0.14 + (1 - muzzleAlpha) * 0.14);
              for (let s = 0; s < 6; s++) {
                const a = (s * Math.PI) / 3;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
                ctx.stroke();
              }
              ctx.fillStyle = 'rgba(235, 242, 255, 0.78)';
              ctx.beginPath();
              ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2);
              ctx.fill();
            } else {
              const burstColor =
                mon.sprite === 'slime'
                  ? '#7dff87'
                  : mon.sprite === 'imp'
                    ? '#ff7a2e'
                    : mon.sprite === 'skeleton_archer'
                      ? '#c47dff'
                      : mon.sprite === 'boss_lich'
                        ? '#6fe6ff'
                        : mon.sprite === 'boss_warden'
                          ? '#ff4d5a'
                          : '#ffd480';
              const r = ts * (0.12 + (1 - muzzleAlpha) * 0.15);
              ctx.fillStyle = burstColor;
              ctx.beginPath();
              ctx.arc(0, 0, r, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#ffffff';
              ctx.beginPath();
              ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
        }
      });

      labelDraws.push(() => {
        const isSlayerTarget =
          Boolean(this.self?.slayerTask) &&
          this.self!.slayerTask!.monsterTemplateId === mon.templateId &&
          this.self!.slayerTask!.killed < this.self!.slayerTask!.required;
        const barW = mon.isWorldBoss
          ? Math.round(ts * 1.65)
          : mon.isBoss
            ? Math.round(ts * 1.3)
            : mon.isSuperior
              ? Math.round(ts * 1.18)
              : mon.isElite
                ? Math.round(ts * 1.05)
                : Math.round(ts * 0.84);
        const barX = px + (ts - barW) / 2;
        const barY = drawY - 7;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
        ctx.fillRect(barX - 1, barY - 1, barW + 2, 7);
        ctx.fillStyle = mon.isWorldBoss
          ? '#facc15'
          : mon.isBoss
            ? '#f59e0b'
            : mon.isSuperior
              ? '#e879f9'
              : mon.isElite
                ? '#fbbf24'
                : mon.isTreasureGoblin
                  ? '#facc15'
                  : '#d6453e';
        ctx.fillRect(barX, barY, Math.max(0, barW * (mon.hp / Math.max(1, mon.maxHp))), 5);

        if ((mon.eliteShieldHp ?? 0) > 0) {
          const shieldMax = Math.max(1, Math.round(mon.maxHp * 0.35));
          const shieldPct = Math.min(1, (mon.eliteShieldHp ?? 0) / shieldMax);
          ctx.fillStyle = '#c084fc';
          ctx.fillRect(barX, barY - 3, Math.max(2, barW * shieldPct), 2.5);
        }

        // Subtle aggro dot next to HP bar when this enemy is actively focused on you!
        if (!mon.isTrainingDummy && mon.targetPlayerId === this.self?.id) {
          ctx.save();
          ctx.fillStyle = isTaunted ? '#fbbf24' : '#ef4444';
          ctx.strokeStyle = '#140c0a';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(barX - 5, barY + 2.5, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Compact elemental primer / vulnerability dots on the right end of monster HP bar
        const statusDots: string[] = [];
        if (mon.chilledUntil && mon.chilledUntil > monsterServerNow) statusDots.push('#38bdf8');
        if (mon.burningUntil && mon.burningUntil > monsterServerNow) statusDots.push('#fb923c');
        if (mon.poisonedUntil && mon.poisonedUntil > monsterServerNow) statusDots.push('#4ade80');
        if (mon.vulnerableUntil && mon.vulnerableUntil > monsterServerNow) statusDots.push('#facc15');
        if (statusDots.length > 0) {
          ctx.save();
          for (let di = 0; di < statusDots.length; di++) {
            ctx.fillStyle = statusDots[di];
            ctx.strokeStyle = '#140c0a';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.arc(barX + barW + 5 + di * 6.5, barY + 2.5, 2.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        }

        const labelIcons: HTMLCanvasElement[] = [];
        if (isTaunted) labelIcons.push(getPixelIconCanvas('shield'));
        if (mon.isWorldBoss || mon.isBoss) {
          labelIcons.push(getPixelIconCanvas('crown'));
        } else if (mon.isSuperior || isSlayerTarget) {
          labelIcons.push(getPixelIconCanvas('npc_slayer_master'));
        } else if (mon.isTreasureGoblin) {
          labelIcons.push(getPixelIconCanvas('coin'));
        } else if (mon.isElite) {
          labelIcons.push(getPixelIconCanvas('star'));
        }
        const labelText =
          mon.isBoss || mon.isTreasureGoblin ? mon.name : `${mon.name} Lv.${mon.level}`;
        const labelColor = mon.isWorldBoss
          ? '#fef08a'
          : mon.isBoss
            ? '#ffd54f'
            : mon.isSuperior
              ? '#f0abfc'
              : mon.isTreasureGoblin
                ? '#fde047'
                : mon.isElite
                  ? '#fbbf24'
                  : isSlayerTarget
                    ? '#fda4af'
                    : '#f0e6d8';
        this.drawWorldLabel(ctx, labelText, px + ts / 2, barY - 5, labelColor, labelIcons);

        if (mon.isWorldBoss) {
          this.drawWorldLabel(ctx, 'WORLD BOSS', px + ts / 2, barY - 19, '#facc15', getPixelIconCanvas('crown'));
        } else if (mon.isSuperior) {
          this.drawWorldLabel(ctx, 'SUPERIOR FOE', px + ts / 2, barY - 19, '#e879f9', getPixelIconCanvas('star'));
        } else if (mon.affixes && mon.affixes.length > 0) {
          const tags = mon.affixes.map((id) => ELITE_AFFIX_META[id]?.label ?? id.toUpperCase()).join(' • ');
          const tagColor = ELITE_AFFIX_META[mon.affixes[0]]?.color ?? '#fb923c';
          this.drawWorldLabel(ctx, `[${tags}]`, px + ts / 2, barY - 19, tagColor);
        } else if (mon.isTrainingDummy && now - this.dummyLastHitAt <= 6500 && this.dummyHits.length > 0) {
          this.dummyHits = this.dummyHits.filter((h) => now - h.at <= 5000);
          if (this.dummyHits.length > 0) {
            const totalDmg = this.dummyHits.reduce((sum, h) => sum + h.amount, 0);
            const critCount = this.dummyHits.reduce((sum, h) => sum + (h.isCrit ? 1 : 0), 0);
            const critPct = Math.round((critCount / this.dummyHits.length) * 100);
            const spanSec = Math.max(1.0, (now - this.dummyHits[0].at) / 1000);
            const dps = Math.round(totalDmg / spanSec);
            const dpsText = `DPS ${dps}  •  CRIT ${critPct}%  •  PEAK ${this.dummyPeak}`;
            ctx.save();
            ctx.font = '700 11px "JetBrains Mono", monospace';
            const tw = Math.ceil(ctx.measureText(dpsText).width) + 14;
            const bx = Math.round(px + ts / 2 - tw / 2);
            const by = Math.round(barY - 46);
            ctx.fillStyle = 'rgba(20, 15, 11, 0.92)';
            ctx.fillRect(bx, by, tw, 17);
            ctx.strokeStyle = '#e5be6a';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(bx + 0.5, by + 0.5, tw - 1, 16);
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#fde68a';
            ctx.fillText(dpsText, px + ts / 2, by + 9);
            ctx.restore();
          }
        }

        // Pulsing status/telegraph badge above stunned / charging / pouncing / melee-winding-up monsters!
        if (isStunned) {
          const warnX = px + ts / 2;
          const warnY = barY - 24 + Math.sin(now / 80) * 1.4;
          ctx.save();
          ctx.font = 'bold 13px "Cinzel", Georgia, serif';
          ctx.textAlign = 'center';
          ctx.strokeStyle = '#140c06';
          ctx.lineWidth = 3.5;
          ctx.strokeText('★ STUNNED ★', warnX, warnY);
          ctx.fillStyle = '#fde047';
          ctx.fillText('★ STUNNED ★', warnX, warnY);
          ctx.restore();
        } else if (isChargeWindup) {
          const warnX = px + ts / 2;
          const warnY = barY - 26 + Math.sin(now / 70) * 2;
          const warnLabel = mon.sprite === 'slime' ? '! POUNCE !' : '! CHARGE !';
          ctx.save();
          ctx.font = 'bold 15px "Cinzel", Georgia, serif';
          ctx.textAlign = 'center';
          ctx.strokeStyle = '#140c06';
          ctx.lineWidth = 4;
          ctx.strokeText(warnLabel, warnX, warnY);
          ctx.fillStyle = mon.sprite === 'slime' ? '#bef264' : '#ff9d3b';
          ctx.fillText(warnLabel, warnX, warnY);
          ctx.restore();
        } else if (isMeleeWindup) {
          const warnX = px + ts / 2;
          const warnY = barY - 24 + Math.sin(now / 55) * 1.8;
          ctx.save();
          ctx.font = 'bold 17px "Cinzel", Georgia, serif';
          ctx.textAlign = 'center';
          ctx.strokeStyle = '#180906';
          ctx.lineWidth = 4;
          ctx.strokeText('!', warnX, warnY);
          ctx.fillStyle = '#fbbf24';
          ctx.fillText('!', warnX, warnY);
          ctx.restore();
        }

        // Bobbing targeting chevron above the closest enemy the player is facing (Basic Attack button target)
        if (isFacingCandidate) {
          const chevX = px + ts / 2;
          const chevY = barY - (isStunned || isChargeWindup || isMeleeWindup ? 44 : 28) + Math.sin(now / 170) * 2.2;
          const chevFill = isActivelyAttacking ? '#ff6842' : inClassRange ? '#ffe066' : '#f5e2a0';
          ctx.save();
          ctx.translate(chevX, chevY);
          ctx.beginPath();
          ctx.moveTo(0, 7);
          ctx.lineTo(-9, -2.5);
          ctx.lineTo(-5.2, -5.2);
          ctx.lineTo(0, -0.2);
          ctx.lineTo(5.2, -5.2);
          ctx.lineTo(9, -2.5);
          ctx.closePath();
          ctx.strokeStyle = isActivelyAttacking ? 'rgba(255, 92, 56, 0.45)' : 'rgba(255, 213, 79, 0.42)';
          ctx.lineWidth = 6.2;
          ctx.lineJoin = 'round';
          ctx.stroke();
          ctx.strokeStyle = '#140f0a';
          ctx.lineWidth = 3.4;
          ctx.stroke();
          ctx.fillStyle = chevFill;
          ctx.fill();
          ctx.restore();
        }
      });
    }

    // Players: Only Wizard floats; Knight & Ranger plant their boots flush on the ground with a 4-frame walk cycle!
    this.framePlayerAnchors.clear();
    const localStickMoving = Math.hypot(this.localStickVx, this.localStickVy) >= 0.05;
    for (const p of this.snapshot.players) {
      const isSelf = p.id === this.self.id;
      const vp = isSelf ? selfPos : this.getInterpolated(p.id, p.x, p.y, dtSec);
      const px = vp.x * ts;
      const py = vp.y * ts;
      const isPartyMate = Boolean(this.self.partyId && p.partyId === this.self.partyId && !isSelf);
      const isWizard = p.classId === 'wizard';
      const activeMountId = isSelf ? (this.self.activeMountId ?? p.activeMountId ?? null) : (p.activeMountId ?? null);
      const activeMount = activeMountId ? MOUNT_DEFS[activeMountId] : null;

      // Track distance traveled for 4-phase walk stride animation, trails, and synced footstep/float SFX
      let loco = this.locomotion.get(p.id);
      if (!loco) {
        loco = { lastX: vp.x, lastY: vp.y, distAccum: 0, stepCount: 0, moving: false, lastTrailAt: 0 };
        this.locomotion.set(p.id, loco);
      }
      const frameDx = vp.x - loco.lastX;
      const frameDy = vp.y - loco.lastY;
      const frameDist = Math.hypot(frameDx, frameDy);
      const speed = frameDist / Math.max(0.001, dtSec);
      const isMoving = speed > 0.2 || (isSelf && localStickMoving && frameDist > 0.002);
      loco.lastX = vp.x;
      loco.lastY = vp.y;
      loco.moving = isMoving;

      if (isSelf && isMoving && !localStickMoving && !this.attackAimActive && !this.spellAimPreview && frameDist > 0.004) {
        this.localAimX = frameDx / frameDist;
        this.localAimY = frameDy / frameDist;
        if (Math.abs(this.localAimX) >= 0.08) {
          this.localFacing = this.localAimX < 0 ? 'left' : 'right';
        }
      }

      const tileUnderfoot = this.getTileAt(vp.x + 0.5, vp.y + 0.92);
      let walkFrameIdx = 0;

      if (isMoving) {
        const prevPhase = Math.floor(loco.distAccum * 4.65);
        loco.distAccum += frameDist;
        const nextPhase = Math.floor(loco.distAccum * 4.65);
        walkFrameIdx = nextPhase % PLAYER_WALK_POSES.length;

        if (activeMount) {
          if (now - loco.lastTrailAt >= 85) {
            loco.lastTrailAt = now;
            this.trails.push({
              x: vp.x + 0.5 + (Math.random() - 0.5) * 0.34,
              y: vp.y + 0.94,
              vx: (Math.random() - 0.5) * 0.28,
              vy: -0.18 - Math.random() * 0.14,
              size: activeMount.id === 'rift_drake' || activeMount.id === 'frost_stag' ? 3.2 : 2.9,
              color: activeMount.trailColor,
              createdAt: now,
              durationMs: 380
            });
          }
          if (nextPhase > prevPhase && nextPhase % 2 === 0 && isSelf) {
            loco.stepCount += 1;
            audio.playFootstep(tileUnderfoot, loco.stepCount);
          }
        } else if (!isWizard && nextPhase > prevPhase && nextPhase % 4 === 0) {
          loco.stepCount += 1;
          // Stamp alternating left/right world-locked boot print or pressed grass mark directly onto the terrain!
          const moveAng = frameDist > 0.0005 ? Math.atan2(frameDy, frameDx) : p.dir === 'left' ? Math.PI : 0;
          const sideSign = loco.stepCount % 2 === 0 ? 1 : -1;
          const perpX = -Math.sin(moveAng) * 0.11 * sideSign;
          const perpY = Math.cos(moveAng) * 0.06 * sideSign;
          const isGrassStep = tileUnderfoot === 'grass';
          this.groundDecals.push({
            x: vp.x + 0.5 + perpX,
            y: vp.y + 0.94 + perpY,
            kind: isGrassStep ? 'grass_step' : 'boot',
            angle: moveAng,
            color: isGrassStep
              ? '#1b4720'
              : tileUnderfoot === 'snow' || tileUnderfoot === 'ice'
                ? '#7896b8'
                : tileUnderfoot === 'stone' || tileUnderfoot === 'floor_crypt' || tileUnderfoot === 'floor_sanctum'
                  ? '#2e2a26'
                  : '#3a2515',
            rx: isGrassStep ? 3.0 : 2.4,
            ry: isGrassStep ? 1.8 : 1.4,
            createdAt: now,
            durationMs: isGrassStep ? 2200 : 2800
          });
          if (this.groundDecals.length > 180) {
            this.groundDecals.splice(0, this.groundDecals.length - 180);
          }

          // Kick up a crisp pixel heel dust / grass speck behind the planted boot!
          const backVx = -Math.cos(moveAng) * 0.28 + (Math.random() - 0.5) * 0.14;
          const backVy = -Math.sin(moveAng) * 0.18 - 0.14;
          this.trails.push({
            x: vp.x + 0.5 + perpX - Math.cos(moveAng) * 0.12,
            y: vp.y + 0.95 + perpY,
            vx: backVx,
            vy: backVy,
            size: 2.3,
            color: isGrassStep ? '#86bf6b' : tileUnderfoot === 'snow' ? '#e2f1ff' : '#c9b392',
            createdAt: now,
            durationMs: 280
          });
          if (isSelf) {
            audio.playFootstep(tileUnderfoot, loco.stepCount);
          }
        } else if (isWizard && now - loco.lastTrailAt >= 115) {
          loco.lastTrailAt = now;
          this.trails.push({
            x: vp.x + 0.5 + (Math.random() - 0.5) * 0.28,
            y: vp.y + 0.85 + (Math.random() - 0.5) * 0.1,
            vx: (Math.random() - 0.5) * 0.12,
            vy: -0.25,
            size: 2.6,
            color: '#80e2ff',
            createdAt: now,
            durationMs: 460
          });
        }
      } else {
        loco.distAccum = 0;
      }

      if (isSelf) {
        audio.setFloatingActive(isWizard && !activeMount && isMoving);
      }

      const serverNow = this.snapshot.serverTime + Math.min(80, Math.max(0, now - this.snapshotReceivedAt));
      const isBlocking = serverNow < p.blockUntil;
      const isWeightyMode = isSelf
        ? this.self.combatFeel?.mode === 'weighty'
        : p.combatFeelMode === 'weighty';
      const selfVisualAction = isSelf
        ? this.combatPredictor.getVisualCombatAction(
            this.self,
            this.self.combatAction ?? p.combatAction ?? null,
            serverNow,
            now,
            isWeightyMode && now < this.hitstopUntil,
            this.hitstopFrozenLocalNow,
            this.hitstopFrozenServerNow
          )
        : null;
      const isAttackAnim = selfVisualAction ? selfVisualAction.isAttackAnim : serverNow < p.attackAnimUntil;
      const isInvuln = serverNow < p.invulnUntil || (isSelf && this.combatPredictor.isPredictedInvuln(now));
      const activeCombatAction = selfVisualAction ? selfVisualAction.action : (p.combatAction ?? null);
      const actionNow = selfVisualAction
        ? selfVisualAction.actionNow
        : serverNow;

      // Resolve live aim vector (tracks right-stick/spell aim at 60fps and server combatAction/attackDir for all heroes!)
      const activeSpellPreview = isSelf ? this.spellAimPreview : null;
      const isManualAiming = isSelf && this.attackAimActive;
      const isSpellAiming = activeSpellPreview !== null;
      const aimX = isSelf
        ? activeSpellPreview
          ? activeSpellPreview.aimX
          : this.attackAimActive
            ? this.attackAimX
            : this.localAimX
        : p.aimX;
      const aimY = isSelf
        ? activeSpellPreview
          ? activeSpellPreview.aimY
          : this.attackAimActive
            ? this.attackAimY
            : this.localAimY
        : p.aimY;

      const hasLiveAction = Boolean(activeCombatAction && actionNow < activeCombatAction.endsAt);
      const liveBowManualTrack =
        isManualAiming && activeCombatAction?.kind === 'bow_draw' && Math.hypot(this.attackAimX, this.attackAimY) >= 0.1;
      let actionDirX = aimX;
      let actionDirY = aimY;
      if (activeSpellPreview) {
        actionDirX = activeSpellPreview.aimX;
        actionDirY = activeSpellPreview.aimY;
      } else if (liveBowManualTrack) {
        actionDirX = this.attackAimX;
        actionDirY = this.attackAimY;
      } else if (hasLiveAction && activeCombatAction) {
        actionDirX = activeCombatAction.dirX;
        actionDirY = activeCombatAction.dirY;
      } else if (isAttackAnim && Math.hypot(p.attackDirX, p.attackDirY) >= 0.1) {
        actionDirX = p.attackDirX;
        actionDirY = p.attackDirY;
      }
      const fallbackDirX = p.dir === 'left' ? -1 : p.dir === 'right' ? 1 : 0;
      const fallbackDirY = p.dir === 'up' ? -1 : p.dir === 'down' ? 1 : 0;
      const actionDirLen = Math.hypot(actionDirX, actionDirY);
      const normActDirX =
        actionDirLen >= 0.05
          ? actionDirX / actionDirLen
          : isMoving && frameDist > 0.004
            ? frameDx / frameDist
            : fallbackDirX;
      const normActDirY =
        actionDirLen >= 0.05
          ? actionDirY / actionDirLen
          : isMoving && frameDist > 0.004
            ? frameDy / frameDist
            : fallbackDirY;

      let facingLeft = isSelf && this.localFacing ? this.localFacing === 'left' : p.dir === 'left';
      if (activeSpellPreview && Math.abs(activeSpellPreview.aimX) >= 0.06) {
        facingLeft = activeSpellPreview.aimX < 0;
      } else if (isManualAiming && Math.abs(this.attackAimX) >= 0.06) {
        facingLeft = this.attackAimX < 0;
      } else if ((hasLiveAction || isAttackAnim) && Math.abs(normActDirX) >= 0.06) {
        facingLeft = normActDirX < 0;
      } else if (Math.abs(normActDirX) >= 0.08) {
        facingLeft = normActDirX < 0;
      }

      const activeFishingVis = !activeMount && isSelf ? this.selfFishingVisual : null;
      const isRemoteFishing =
        !activeMount &&
        !activeFishingVis &&
        p.activeSkill === 'fishing' &&
        typeof p.skillTargetX === 'number' &&
        typeof p.skillTargetY === 'number';
      const fishTargetTileX = activeFishingVis?.targetX ?? p.skillTargetX;
      const fishTargetTileY = activeFishingVis?.targetY ?? p.skillTargetY;

      const activeNonFishSkill =
        !activeMount &&
        !activeFishingVis &&
        !isRemoteFishing &&
        !isMoving &&
        p.activeSkill &&
        p.activeSkill !== 'fishing' &&
        (p.activeSkill === 'woodcutting' ||
          p.activeSkill === 'mining' ||
          !p.skillAnimUntil ||
          p.skillAnimUntil > serverNow)
          ? p.activeSkill
          : null;
      const isToolSwingSkill = activeNonFishSkill === 'woodcutting' || activeNonFishSkill === 'mining';

      // Resolve live Per-Dish & Multi-Station Walking Chef Choreography!
      let cookSpec: CookingSpectacleFrame | null = null;
      let cookWalkTile: { x: number; y: number } | null = null;
      let isChefWalking = false;
      let chefWalkFrameIdx = 0;
      let chefWalkAimDeg: number | null = null;
      if (activeNonFishSkill === 'cooking' && typeof p.skillTargetX === 'number' && typeof p.skillTargetY === 'number') {
        const cookStart = isSelf ? (this.self.skillAnimStartedAt ?? p.skillAnimStartedAt) : p.skillAnimStartedAt;
        const cookUntil = isSelf ? (this.self.skillAnimUntil ?? p.skillAnimUntil) : p.skillAnimUntil;
        const cookLabel = isSelf ? this.self.skillActivityLabel : null;
        const cookDishId = isSelf ? (this.self.skillActivityIcon ?? p.skillActivityIcon) : p.skillActivityIcon;
        const cookNodeId = isSelf ? (this.self.skillNodeId ?? p.skillNodeId) : p.skillNodeId;
        const matchedNode = (this.snapshot.resourceNodes ?? []).find(
          (rn) => rn.id === cookNodeId || (rn.kind === 'campfire' && rn.x === p.skillTargetX && rn.y === p.skillTargetY)
        );
        cookSpec = resolveCookingSpectacle(
          serverNow,
          cookStart,
          cookUntil,
          cookLabel,
          cookDishId,
          matchedNode?.id ?? cookNodeId,
          matchedNode?.tierId
        );

        // Smooth, unhurried walking between kitchen workstations starting right from wherever the player stood!
        const workTargetX = p.skillTargetX + cookSpec.stationOffsetX;
        const workTargetY = p.skillTargetY + cookSpec.stationOffsetY;
        let cw = this.playerCookWalkPos.get(p.id);
        if (!cw || now - cw.lastMs > 1200) {
          cw = { x: vp.x, y: vp.y, dist: 0, stepCount: 0, lastMs: now };
          this.playerCookWalkPos.set(p.id, cw);
        }
        const cwDt = Math.min(0.1, Math.max(0.001, (now - cw.lastMs) / 1000));
        cw.lastMs = now;

        // If starting behind/north of the stove, step around the nearer side edge first instead of walking through the fire!
        let navTargetX = workTargetX;
        let navTargetY = workTargetY;
        const kitchenLeftEdge = cookSpec.isIndoorKitchen ? p.skillTargetX - 2.25 : p.skillTargetX - 1.05;
        const kitchenRightEdge = cookSpec.isIndoorKitchen ? p.skillTargetX + 2.85 : p.skillTargetX + 1.55;
        if (cw.y < workTargetY - 0.25 && cw.x > kitchenLeftEdge + 0.15 && cw.x < kitchenRightEdge - 0.15) {
          const goLeft = Math.abs(cw.x - kitchenLeftEdge) <= Math.abs(cw.x - kitchenRightEdge);
          navTargetX = goLeft ? kitchenLeftEdge : kitchenRightEdge;
          navTargetY = cw.y;
        }

        const dxW = navTargetX - cw.x;
        const dyW = navTargetY - cw.y;
        const distW = Math.hypot(dxW, dyW);
        const totalDistW = Math.hypot(workTargetX - cw.x, workTargetY - cw.y);
        const chefSpeed = cookSpec.isIndoorKitchen ? 1.95 : 1.55;
        if (totalDistW > 0.08 && distW > 0.01) {
          isChefWalking = true;
          const step = Math.min(distW, chefSpeed * cwDt);
          const prevPhase = Math.floor(cw.dist * 4.5);
          cw.x += (dxW / distW) * step;
          cw.y += (dyW / distW) * step;
          cw.dist += step;
          const nextPhase = Math.floor(cw.dist * 4.5);
          chefWalkFrameIdx = nextPhase % PLAYER_WALK_POSES.length;
          if (isSelf && nextPhase > prevPhase && nextPhase % 4 === 0) {
            cw.stepCount += 1;
            audio.playFootstep('stone', cw.stepCount);
          }
          if (Math.abs(dyW) > Math.abs(dxW) * 1.25) {
            chefWalkAimDeg = dyW > 0 ? 90 : -90;
          } else if (Math.abs(dxW) > 0.02) {
            facingLeft = dxW < 0;
          }
        } else {
          cw.x = workTargetX;
          cw.y = workTargetY;
          facingLeft = cookSpec.facingLeft;
        }
        cookWalkTile = { x: cw.x, y: cw.y };

        if (isSelf && !isChefWalking) {
          const beatKey = `${cookStart ?? 0}:${cookSpec.styleId}:${cookSpec.stage}:${cookSpec.chopBeatIndex}`;
          if (this.lastCookBeatKey.get(p.id) !== beatKey) {
            this.lastCookBeatKey.set(p.id, beatKey);
            if (cookSpec.stage === 'load_logs' && cookSpec.pose === 'skill_cook_logs_b') {
              audio.playCookLoadLogs();
            } else if (cookSpec.stage === 'prep_chop' && cookSpec.pose === 'skill_cook_chop_down') {
              audio.playCookChop();
            } else if (cookSpec.stage === 'prep_slice' && cookSpec.pose === 'skill_cook_slice_b') {
              audio.playCookSlice();
            } else if (cookSpec.stage === 'hearth_smoke' && cookSpec.pose === 'skill_cook_bellows_b') {
              audio.playCookBellows();
            } else if (cookSpec.stage === 'oven_fire') {
              audio.playOvenRoar();
            } else if (cookSpec.stage === 'skillet_baste' && cookSpec.pose === 'skill_cook_baste_b') {
              audio.playCookBaste();
            } else if (cookSpec.stage === 'spice_dust' && cookSpec.pose === 'skill_cook_spice_b') {
              audio.playCookSpice();
            } else if (cookSpec.stage === 'cauldron_stir' && cookSpec.pose === 'skill_cook_stew_a') {
              audio.playCookStew();
            } else if (cookSpec.stage === 'flambe_sear' && cookSpec.pose === 'skill_cook_b') {
              audio.playCook();
            } else if (cookSpec.stage === 'serve_reveal') {
              audio.playCookServe();
            }
          }
        }
      } else {
        this.lastCookBeatKey.delete(p.id);
        const prevCw = this.playerCookWalkPos.get(p.id);
        if (prevCw && !isMoving && now - prevCw.lastMs <= 600) {
          const retDt = Math.min(0.1, Math.max(0.001, (now - prevCw.lastMs) / 1000));
          prevCw.lastMs = now;
          const rdx = vp.x - prevCw.x;
          const rdy = vp.y - prevCw.y;
          const rDist = Math.hypot(rdx, rdy);
          if (rDist > 0.08) {
            isChefWalking = true;
            const step = Math.min(rDist, 1.85 * retDt);
            prevCw.x += (rdx / rDist) * step;
            prevCw.y += (rdy / rDist) * step;
            prevCw.dist += step;
            chefWalkFrameIdx = Math.floor(prevCw.dist * 4.5) % PLAYER_WALK_POSES.length;
            if (Math.abs(rdy) > Math.abs(rdx) * 1.25) {
              chefWalkAimDeg = rdy > 0 ? 90 : -90;
            } else if (Math.abs(rdx) > 0.02) {
              facingLeft = rdx < 0;
            }
            cookWalkTile = { x: prevCw.x, y: prevCw.y };
          } else {
            this.playerCookWalkPos.delete(p.id);
          }
        } else {
          this.playerCookWalkPos.delete(p.id);
        }
      }

      // Resolve live Multi-Station Walking Blacksmith Choreography (Smelting, Blades, Plate Armor, Bows/Staves, Charms)!
      let smithSpec: SmithingSpectacleFrame | null = null;
      let smithWalkTile: { x: number; y: number } | null = null;
      let isSmithWalking = false;
      let smithWalkFrameIdx = 0;
      let smithWalkAimDeg: number | null = null;
      if (activeNonFishSkill === 'smithing' && typeof p.skillTargetX === 'number' && typeof p.skillTargetY === 'number') {
        const smithStart = isSelf ? (this.self.skillAnimStartedAt ?? p.skillAnimStartedAt) : p.skillAnimStartedAt;
        const smithUntil = isSelf ? (this.self.skillAnimUntil ?? p.skillAnimUntil) : p.skillAnimUntil;
        const smithLabel = isSelf ? this.self.skillActivityLabel : null;
        const smithItemId = isSelf ? (this.self.skillActivityIcon ?? p.skillActivityIcon) : p.skillActivityIcon;
        const smithNodeId = isSelf ? (this.self.skillNodeId ?? p.skillNodeId) : p.skillNodeId;
        const matchedAnvil = (this.snapshot.resourceNodes ?? []).find(
          (rn) => rn.id === smithNodeId || (rn.kind === 'anvil' && rn.x === p.skillTargetX && rn.y === p.skillTargetY)
        );
        smithSpec = resolveSmithingSpectacle(
          serverNow,
          smithStart,
          smithUntil,
          smithLabel,
          smithItemId,
          matchedAnvil?.id ?? smithNodeId,
          matchedAnvil?.tierId
        );

        // Smooth, unhurried walking between foundry workstations starting right from wherever the player stood!
        const workTargetX = p.skillTargetX + smithSpec.stationOffsetX;
        const workTargetY = p.skillTargetY + smithSpec.stationOffsetY;
        let sw = this.playerSmithWalkPos.get(p.id);
        if (!sw || now - sw.lastMs > 1200) {
          sw = { x: vp.x, y: vp.y, dist: 0, stepCount: 0, lastMs: now };
          this.playerSmithWalkPos.set(p.id, sw);
        }
        const swDt = Math.min(0.1, Math.max(0.001, (now - sw.lastMs) / 1000));
        sw.lastMs = now;

        // If starting behind/north of the forge, step around the nearer side edge first instead of walking through hot coals!
        let navTargetX = workTargetX;
        let navTargetY = workTargetY;
        const forgeLeftEdge = smithSpec.isIndoorFoundry ? p.skillTargetX - 2.65 : p.skillTargetX - 1.35;
        const forgeRightEdge = smithSpec.isIndoorFoundry ? p.skillTargetX + 2.55 : p.skillTargetX + 1.35;
        if (sw.y < workTargetY - 0.28 && sw.x > forgeLeftEdge + 0.15 && sw.x < forgeRightEdge - 0.15) {
          const goLeft = Math.abs(sw.x - forgeLeftEdge) <= Math.abs(sw.x - forgeRightEdge);
          navTargetX = goLeft ? forgeLeftEdge : forgeRightEdge;
          navTargetY = sw.y;
        }

        const dxS = navTargetX - sw.x;
        const dyS = navTargetY - sw.y;
        const distS = Math.hypot(dxS, dyS);
        const totalDistS = Math.hypot(workTargetX - sw.x, workTargetY - sw.y);
        const smithSpeed = smithSpec.isIndoorFoundry ? SMITHING_WALK_SPEED_INDOOR : SMITHING_WALK_SPEED_OUTDOOR;
        if (totalDistS > 0.08 && distS > 0.01) {
          isSmithWalking = true;
          const step = Math.min(distS, smithSpeed * swDt);
          const prevPhase = Math.floor(sw.dist * 4.5);
          sw.x += (dxS / distS) * step;
          sw.y += (dyS / distS) * step;
          sw.dist += step;
          const nextPhase = Math.floor(sw.dist * 4.5);
          smithWalkFrameIdx = nextPhase % PLAYER_WALK_POSES.length;
          if (isSelf && nextPhase > prevPhase && nextPhase % 4 === 0) {
            sw.stepCount += 1;
            audio.playFootstep('stone', sw.stepCount);
          }
          if (Math.abs(dyS) > Math.abs(dxS) * 1.25) {
            smithWalkAimDeg = dyS > 0 ? 90 : -90;
          } else if (Math.abs(dxS) > 0.02) {
            facingLeft = dxS < 0;
          }
        } else {
          sw.x = workTargetX;
          sw.y = workTargetY;
          facingLeft = smithSpec.facingLeft;
        }
        smithWalkTile = { x: sw.x, y: sw.y };

        if (isSelf && !isSmithWalking) {
          const beatKey = `${smithStart ?? 0}:${smithSpec.styleId}:${smithSpec.stage}:${smithSpec.beatIndex}`;
          if (this.lastSmithBeatKey.get(p.id) !== beatKey) {
            this.lastSmithBeatKey.set(p.id, beatKey);
            if (smithSpec.stage === 'smelt_load' && smithSpec.pose === 'skill_smith_load_b') {
              audio.playSmithLoadOre();
            } else if (
              (smithSpec.stage === 'smelt_bellows' || smithSpec.stage === 'forge_heat') &&
              smithSpec.pose === 'skill_smith_bellows_b'
            ) {
              audio.playCookBellows();
            } else if (smithSpec.stage === 'smelt_pour' && smithSpec.pose === 'skill_smith_pour_b') {
              audio.playSmithPour();
            } else if (
              (smithSpec.stage === 'forge_hammer' || smithSpec.stage === 'armor_shape') &&
              smithSpec.pose === 'skill_smith_strike'
            ) {
              audio.playAnvilClang();
            } else if (smithSpec.stage === 'armor_rivet' && smithSpec.pose === 'skill_smith_rivet_b') {
              audio.playSmithRivet();
            } else if (smithSpec.stage === 'forge_quench') {
              audio.playSmithQuench();
            } else if (smithSpec.stage === 'forge_grind' && smithSpec.pose === 'skill_smith_grind_b') {
              audio.playSmithGrind();
            } else if (smithSpec.stage === 'smith_reveal') {
              audio.playCookServe();
            }
          }
        }
      } else {
        this.lastSmithBeatKey.delete(p.id);
        const prevSw = this.playerSmithWalkPos.get(p.id);
        if (prevSw && !isMoving && now - prevSw.lastMs <= 600) {
          const retDt = Math.min(0.1, Math.max(0.001, (now - prevSw.lastMs) / 1000));
          prevSw.lastMs = now;
          const rdx = vp.x - prevSw.x;
          const rdy = vp.y - prevSw.y;
          const rDist = Math.hypot(rdx, rdy);
          if (rDist > 0.08) {
            isSmithWalking = true;
            const step = Math.min(rDist, SMITHING_WALK_SPEED_OUTDOOR * retDt);
            prevSw.x += (rdx / rDist) * step;
            prevSw.y += (rdy / rDist) * step;
            prevSw.dist += step;
            smithWalkFrameIdx = Math.floor(prevSw.dist * 4.5) % PLAYER_WALK_POSES.length;
            if (Math.abs(rdy) > Math.abs(rdx) * 1.25) {
              smithWalkAimDeg = rdy > 0 ? 90 : -90;
            } else if (Math.abs(rdx) > 0.02) {
              facingLeft = rdx < 0;
            }
            smithWalkTile = { x: prevSw.x, y: prevSw.y };
          } else {
            this.playerSmithWalkPos.delete(p.id);
          }
        } else {
          this.playerSmithWalkPos.delete(p.id);
        }
      }

      // Resolve live 5-Stage Multi-Station Herblore Alchemy Spectacle (Mortar -> Infuse -> Cauldron Stir -> Vial Rack -> Reveal)!
      let herbSpec: HerbloreSpectacleFrame | null = null;
      let herbWalkTile: { x: number; y: number } | null = null;
      let isHerbWalking = false;
      let herbWalkFrameIdx = 0;
      let herbWalkAimDeg: number | null = null;
      const herbAnimVariant = isSelf ? (this.self.skillAnimVariant ?? p.skillAnimVariant) : p.skillAnimVariant;
      if (
        activeNonFishSkill === 'herblore' &&
        herbAnimVariant === 'brew' &&
        typeof p.skillTargetX === 'number' &&
        typeof p.skillTargetY === 'number'
      ) {
        const herbStart = isSelf ? (this.self.skillAnimStartedAt ?? p.skillAnimStartedAt) : p.skillAnimStartedAt;
        const herbUntil = isSelf ? (this.self.skillAnimUntil ?? p.skillAnimUntil) : p.skillAnimUntil;
        const herbLabel = isSelf ? this.self.skillActivityLabel : null;
        const herbItemId = isSelf ? (this.self.skillActivityIcon ?? p.skillActivityIcon) : p.skillActivityIcon;
        herbSpec = resolveHerbloreSpectacle(serverNow, herbStart, herbUntil, herbLabel, herbItemId);

        const workTargetX = p.skillTargetX + herbSpec.stationOffsetX;
        const workTargetY = p.skillTargetY + herbSpec.stationOffsetY;
        let hw = this.playerHerbWalkPos.get(p.id);
        if (!hw || now - hw.lastMs > 1200) {
          hw = { x: vp.x, y: vp.y, dist: 0, stepCount: 0, lastMs: now };
          this.playerHerbWalkPos.set(p.id, hw);
        }
        const hwDt = Math.min(0.1, Math.max(0.001, (now - hw.lastMs) / 1000));
        hw.lastMs = now;

        // If starting behind/north of the cauldron, step around the nearer side edge first instead of stepping through the pot!
        let navTargetX = workTargetX;
        let navTargetY = workTargetY;
        const cauldronLeftEdge = p.skillTargetX - 1.15;
        const cauldronRightEdge = p.skillTargetX + 1.15;
        if (hw.y < workTargetY - 0.25 && hw.x > cauldronLeftEdge + 0.15 && hw.x < cauldronRightEdge - 0.15) {
          const goLeft = Math.abs(hw.x - cauldronLeftEdge) <= Math.abs(hw.x - cauldronRightEdge);
          navTargetX = goLeft ? cauldronLeftEdge : cauldronRightEdge;
          navTargetY = hw.y;
        }

        const dxH = navTargetX - hw.x;
        const dyH = navTargetY - hw.y;
        const distH = Math.hypot(dxH, dyH);
        const totalDistH = Math.hypot(workTargetX - hw.x, workTargetY - hw.y);
        if (totalDistH > 0.08 && distH > 0.01) {
          isHerbWalking = true;
          const step = Math.min(distH, HERBLORE_WALK_SPEED * hwDt);
          const prevPhase = Math.floor(hw.dist * 4.5);
          hw.x += (dxH / distH) * step;
          hw.y += (dyH / distH) * step;
          hw.dist += step;
          const nextPhase = Math.floor(hw.dist * 4.5);
          herbWalkFrameIdx = nextPhase % PLAYER_WALK_POSES.length;
          if (isSelf && nextPhase > prevPhase && nextPhase % 4 === 0) {
            hw.stepCount += 1;
            audio.playFootstep('stone', hw.stepCount);
          }
          if (Math.abs(dyH) > Math.abs(dxH) * 1.25) {
            herbWalkAimDeg = dyH > 0 ? 90 : -90;
          } else if (Math.abs(dxH) > 0.02) {
            facingLeft = dxH < 0;
          }
        } else {
          hw.x = workTargetX;
          hw.y = workTargetY;
          facingLeft = herbSpec.facingLeft;
        }
        herbWalkTile = { x: hw.x, y: hw.y };

        if (isSelf && !isHerbWalking) {
          const beatKey = `${herbStart ?? 0}:${herbSpec.stage}:${herbSpec.beatIndex}`;
          if (this.lastHerbBeatKey.get(p.id) !== beatKey) {
            this.lastHerbBeatKey.set(p.id, beatKey);
            if (herbSpec.stage === 'herb_grind' && herbSpec.pose === 'skill_brew_grind_b') {
              audio.playCookChop();
            } else if (herbSpec.stage === 'cauldron_infuse') {
              audio.playCookSpice();
            } else if (herbSpec.stage === 'cauldron_stir' && herbSpec.pose === 'skill_brew_stir_a') {
              audio.playCookStew();
            } else if (herbSpec.stage === 'vial_bottle') {
              audio.playAlchemyBrew();
            } else if (herbSpec.stage === 'brew_reveal') {
              audio.playCookServe();
            }
          }
        }
      } else {
        this.lastHerbBeatKey.delete(p.id);
        const prevHw = this.playerHerbWalkPos.get(p.id);
        if (prevHw && !isMoving && now - prevHw.lastMs <= 600) {
          const retDt = Math.min(0.1, Math.max(0.001, (now - prevHw.lastMs) / 1000));
          prevHw.lastMs = now;
          const rdx = vp.x - prevHw.x;
          const rdy = vp.y - prevHw.y;
          const rDist = Math.hypot(rdx, rdy);
          if (rDist > 0.08) {
            isHerbWalking = true;
            const step = Math.min(rDist, HERBLORE_WALK_SPEED * retDt);
            prevHw.x += (rdx / rDist) * step;
            prevHw.y += (rdy / rDist) * step;
            prevHw.dist += step;
            herbWalkFrameIdx = Math.floor(prevHw.dist * 4.5) % PLAYER_WALK_POSES.length;
            if (Math.abs(rdy) > Math.abs(rdx) * 1.25) {
              herbWalkAimDeg = rdy > 0 ? 90 : -90;
            } else if (Math.abs(rdx) > 0.02) {
              facingLeft = rdx < 0;
            }
            herbWalkTile = { x: prevHw.x, y: prevHw.y };
          } else {
            this.playerHerbWalkPos.delete(p.id);
          }
        } else {
          this.playerHerbWalkPos.delete(p.id);
        }
      }

      // Resolve live 6-Act Multi-Station Runecrafting Altar Spectacle (Place Essence -> Inscribe West/East -> Channel -> Bind -> Reveal)!
      let runeSpec: RunecraftingSpectacleFrame | null = null;
      let runeWalkTile: { x: number; y: number } | null = null;
      let isRuneWalking = false;
      let runeWalkFrameIdx = 0;
      let runeWalkAimDeg: number | null = null;
      const runeAnimVariant = isSelf ? (this.self.skillAnimVariant ?? p.skillAnimVariant) : p.skillAnimVariant;
      if (
        activeNonFishSkill === 'runecrafting' &&
        runeAnimVariant === 'imbue' &&
        typeof p.skillTargetX === 'number' &&
        typeof p.skillTargetY === 'number'
      ) {
        const runeStart = isSelf ? (this.self.skillAnimStartedAt ?? p.skillAnimStartedAt) : p.skillAnimStartedAt;
        const runeUntil = isSelf ? (this.self.skillAnimUntil ?? p.skillAnimUntil) : p.skillAnimUntil;
        const runeLabel = isSelf ? this.self.skillActivityLabel : null;
        const runeItemId = isSelf ? (this.self.skillActivityIcon ?? p.skillActivityIcon) : p.skillActivityIcon;
        runeSpec = resolveRunecraftingSpectacle(serverNow, runeStart, runeUntil, runeLabel, runeItemId);

        const workTargetX = p.skillTargetX + runeSpec.stationOffsetX;
        const workTargetY = p.skillTargetY + runeSpec.stationOffsetY;
        let rw = this.playerRuneWalkPos.get(p.id);
        if (!rw || now - rw.lastMs > 1200) {
          rw = { x: vp.x, y: vp.y, dist: 0, stepCount: 0, lastMs: now };
          this.playerRuneWalkPos.set(p.id, rw);
        }
        const rwDt = Math.min(0.1, Math.max(0.001, (now - rw.lastMs) / 1000));
        rw.lastMs = now;

        let navTargetX = workTargetX;
        let navTargetY = workTargetY;
        const altarLeftEdge = p.skillTargetX - 1.15;
        const altarRightEdge = p.skillTargetX + 1.15;
        if (rw.y < workTargetY - 0.25 && rw.x > altarLeftEdge + 0.15 && rw.x < altarRightEdge - 0.15) {
          const goLeft = Math.abs(rw.x - altarLeftEdge) <= Math.abs(rw.x - altarRightEdge);
          navTargetX = goLeft ? altarLeftEdge : altarRightEdge;
          navTargetY = rw.y;
        }

        const dxR = navTargetX - rw.x;
        const dyR = navTargetY - rw.y;
        const distR = Math.hypot(dxR, dyR);
        const totalDistR = Math.hypot(workTargetX - rw.x, workTargetY - rw.y);
        if (totalDistR > 0.08 && distR > 0.01) {
          isRuneWalking = true;
          const step = Math.min(distR, RUNECRAFTING_WALK_SPEED * rwDt);
          const prevPhase = Math.floor(rw.dist * 4.5);
          rw.x += (dxR / distR) * step;
          rw.y += (dyR / distR) * step;
          rw.dist += step;
          const nextPhase = Math.floor(rw.dist * 4.5);
          runeWalkFrameIdx = nextPhase % PLAYER_WALK_POSES.length;
          if (isSelf && nextPhase > prevPhase && nextPhase % 4 === 0) {
            rw.stepCount += 1;
            audio.playFootstep('stone', rw.stepCount);
          }
          if (Math.abs(dyR) > Math.abs(dxR) * 1.25) {
            runeWalkAimDeg = dyR > 0 ? 90 : -90;
          } else if (Math.abs(dxR) > 0.02) {
            facingLeft = dxR < 0;
          }
        } else {
          rw.x = workTargetX;
          rw.y = workTargetY;
          facingLeft = runeSpec.facingLeft;
        }
        runeWalkTile = { x: rw.x, y: rw.y };

        if (isSelf && !isRuneWalking) {
          const beatKey = `${runeStart ?? 0}:${runeSpec.stage}:${runeSpec.beatIndex}`;
          if (this.lastRuneBeatKey.get(p.id) !== beatKey) {
            this.lastRuneBeatKey.set(p.id, beatKey);
            if (runeSpec.stage === 'inscribe_west' || runeSpec.stage === 'inscribe_east') {
              if (runeSpec.pose === 'skill_rune_inscribe_b') audio.playRuneSiphon(false);
            } else if (runeSpec.stage === 'channel_surge' && runeSpec.pose === 'skill_rune_pulse') {
              audio.playRuneSiphon(true);
            } else if (runeSpec.stage === 'bind_rune' || runeSpec.stage === 'rune_reveal') {
              audio.playRuneAttune();
            }
          }
        }
      } else {
        this.lastRuneBeatKey.delete(p.id);
        const prevRw = this.playerRuneWalkPos.get(p.id);
        if (prevRw && !isMoving && now - prevRw.lastMs <= 600) {
          const retDt = Math.min(0.1, Math.max(0.001, (now - prevRw.lastMs) / 1000));
          prevRw.lastMs = now;
          const rdx = vp.x - prevRw.x;
          const rdy = vp.y - prevRw.y;
          const rDist = Math.hypot(rdx, rdy);
          if (rDist > 0.08) {
            isRuneWalking = true;
            const step = Math.min(rDist, RUNECRAFTING_WALK_SPEED * retDt);
            prevRw.x += (rdx / rDist) * step;
            prevRw.y += (rdy / rDist) * step;
            prevRw.dist += step;
            runeWalkFrameIdx = Math.floor(prevRw.dist * 4.5) % PLAYER_WALK_POSES.length;
            if (Math.abs(rdy) > Math.abs(rdx) * 1.25) {
              runeWalkAimDeg = rdy > 0 ? 90 : -90;
            } else if (Math.abs(rdx) > 0.02) {
              facingLeft = rdx < 0;
            }
            runeWalkTile = { x: prevRw.x, y: prevRw.y };
          } else {
            this.playerRuneWalkPos.delete(p.id);
          }
        } else {
          this.playerRuneWalkPos.delete(p.id);
        }
      }

      const fishWaterTarget =
        (activeFishingVis || isRemoteFishing) &&
        typeof fishTargetTileX === 'number' &&
        typeof fishTargetTileY === 'number'
          ? resolveFishingWaterVisualTarget(vp.x, vp.y, fishTargetTileX, fishTargetTileY, ts, (tx, ty) => {
              const tile = this.map?.tiles[ty]?.[tx];
              return tile === 'water' || tile === 'lava_crack';
            })
          : null;

      if (fishWaterTarget) {
        const resolvedTileX = fishWaterTarget.pondX / ts - 0.5;
        if (Math.abs(resolvedTileX - vp.x) > 0.14) {
          facingLeft = resolvedTileX < vp.x;
        }
      } else if (
        activeNonFishSkill &&
        activeNonFishSkill !== 'cooking' &&
        activeNonFishSkill !== 'smithing' &&
        !herbSpec &&
        !runeSpec &&
        typeof p.skillTargetX === 'number'
      ) {
        if (Math.abs(p.skillTargetX - vp.x) > 0.14) {
          facingLeft = p.skillTargetX < vp.x;
        }
      }

      const actionVisual =
        !activeMount && !activeFishingVis && !activeNonFishSkill && isWeightyMode && hasLiveAction && activeCombatAction
          ? resolveCombatActionVisual(activeCombatAction, actionNow, normActDirX, normActDirY)
          : null;

      const isDrawingBagTool =
        isToolSwingSkill && typeof p.skillToolDrawUntil === 'number' && serverNow < p.skillToolDrawUntil;

      let gatherSwingVis: WoodcutSwingVisual | null = null;
      if ((activeNonFishSkill === 'woodcutting' || activeNonFishSkill === 'mining') && !isDrawingBagTool) {
        const gatherNodeKey = `${activeNonFishSkill}:${p.skillNodeId ?? `${p.skillTargetX ?? 0},${p.skillTargetY ?? 0}`}`;
        let wcStart = this.woodcutSessionStart.get(p.id);
        if (!wcStart || wcStart.nodeId !== gatherNodeKey) {
          wcStart = { nodeId: gatherNodeKey, startedAt: now };
          this.woodcutSessionStart.set(p.id, wcStart);
        }
        const nodeDy =
          typeof p.skillTargetY === 'number' ? Math.max(-1, Math.min(1, p.skillTargetY - vp.y)) : 0;
        gatherSwingVis = resolveGatherSwingVisual(activeNonFishSkill, {
          serverNow,
          attackAnimUntil: p.attackAnimUntil,
          sessionElapsedMs: Math.max(0, now - wcStart.startedAt),
          treeDeltaY: nodeDy
        });
      } else if (this.woodcutSessionStart.has(p.id)) {
        this.woodcutSessionStart.delete(p.id);
      }

      const walkPoses = PLAYER_WALK_POSES;
      let pose: CharacterPose = 'idle';
      if (activeMount) {
        pose = 'idle';
      } else if (activeFishingVis) {
        switch (activeFishingVis.phase) {
          case 'draw_rod':
            pose = 'fish_draw_rod';
            break;
          case 'bait':
            pose = 'fish_bait';
            break;
          case 'cast_back':
            pose = 'fish_cast_back';
            break;
          case 'cast_fwd':
            pose = 'fish_cast_fwd';
            break;
          case 'wait':
          case 'escaped':
            pose = 'fish_wait';
            break;
          case 'bite':
            pose = 'fish_reel_brace';
            break;
          case 'reeling':
            if (activeFishingVis.fishSurging && !activeFishingVis.inZone) {
              pose = 'fish_reel_brace';
            } else {
              pose = Math.floor(activeFishingVis.reelCrankRad / Math.PI) % 2 === 0 ? 'fish_reel_a' : 'fish_reel_b';
            }
            break;
          case 'catch_leap':
            pose = 'fish_catch_hold';
            break;
          case 'bag_stow':
            pose = 'fish_bag_stow';
            break;
        }
      } else if (isRemoteFishing) {
        pose =
          typeof p.skillToolDrawUntil === 'number' && serverNow < p.skillToolDrawUntil
            ? 'fish_draw_rod'
            : 'fish_wait';
      } else if (isDrawingBagTool) {
        pose = 'fish_draw_rod';
      } else if (gatherSwingVis) {
        pose = gatherSwingVis.pose;
        if (typeof p.skillTargetX === 'number' && Math.abs(p.skillTargetX - vp.x) >= 0.05) {
          facingLeft = p.skillTargetX < vp.x;
        }
      } else if (activeNonFishSkill === 'cooking' && cookSpec) {
        pose = isChefWalking ? walkPoses[chefWalkFrameIdx % walkPoses.length] : cookSpec.pose;
      } else if (isChefWalking) {
        pose = walkPoses[chefWalkFrameIdx % walkPoses.length];
      } else if (activeNonFishSkill === 'smithing' && smithSpec) {
        pose = isSmithWalking ? walkPoses[smithWalkFrameIdx % walkPoses.length] : smithSpec.pose;
      } else if (isSmithWalking) {
        pose = walkPoses[smithWalkFrameIdx % walkPoses.length];
      } else if (activeNonFishSkill === 'smithing') {
        pose = Math.floor(now / 320) % 2 === 0 ? 'skill_smith_raise' : 'skill_smith_strike';
      } else if (activeNonFishSkill === 'herblore' && herbSpec) {
        pose = isHerbWalking ? walkPoses[herbWalkFrameIdx % walkPoses.length] : herbSpec.pose;
      } else if (isHerbWalking) {
        pose = walkPoses[herbWalkFrameIdx % walkPoses.length];
      } else if (activeNonFishSkill === 'herblore') {
        pose =
          p.skillAnimVariant === 'brew'
            ? Math.floor(now / 350) % 2 === 0
              ? 'skill_brew_stir_a'
              : 'skill_brew_stir_b'
            : isAttackAnim
              ? 'skill_forage_snip'
              : 'skill_forage_kneel';
      } else if (activeNonFishSkill === 'runecrafting' && runeSpec) {
        pose = isRuneWalking ? walkPoses[runeWalkFrameIdx % walkPoses.length] : runeSpec.pose;
      } else if (isRuneWalking) {
        pose = walkPoses[runeWalkFrameIdx % walkPoses.length];
      } else if (activeNonFishSkill === 'runecrafting') {
        pose =
          isAttackAnim || (p.skillAnimVariant === 'imbue' && Math.floor(now / 360) % 2 === 1)
            ? 'skill_rune_pulse'
            : 'skill_rune_channel';
      } else if (activeNonFishSkill === 'fletching' || activeNonFishSkill === 'crafting') {
        pose = Math.floor(now / 320) % 2 === 0 ? 'skill_brew_stir_a' : 'skill_brew_stir_b';
      } else if (actionVisual) {
        pose = actionVisual.pose;
      } else if (isAttackAnim) {
        pose = 'attack';
      } else if (isBlocking && p.classId === 'knight') {
        pose = 'block';
      } else if (isWizard) {
        pose = Math.floor(now / 280) % 2 === 0 ? 'float0' : 'float1';
      } else if (isMoving) {
        pose = walkPoses[walkFrameIdx % walkPoses.length];
      }

      // Hysteresis-stabilized 8-direction movement & idle facing for hero, follower pet, and mount!
      const playerVx = dtSec > 0.001 ? frameDx / dtSec : 0;
      const playerVy = dtSec > 0.001 ? frameDy / dtSec : 0;
      const prevPlayerFacing = this.playerFacing8.get(p.id);
      const playerFacing = updateEntityFacingTracker(prevPlayerFacing, playerVx, playerVy, p.dir, now, {
        minMoveSpeed: 0.14,
        deadbandDeg: 8,
        smoothPivotMs: 0,
        overrideVec: Math.hypot(normActDirX, normActDirY) >= 0.05 ? { x: normActDirX, y: normActDirY } : null
      });
      this.playerFacing8.set(p.id, playerFacing);
      const playerView5 = facing8ToView5(playerFacing.visual);

      const isAnyCraftWalking = isChefWalking || isSmithWalking || isHerbWalking || isRuneWalking;
      const isAimingWeapon =
        !activeMount &&
        !activeFishingVis &&
        !isRemoteFishing &&
        !activeNonFishSkill &&
        !isAnyCraftWalking &&
        (actionVisual !== null || isAttackAnim || isManualAiming || isSpellAiming);
      let actionAimDeg: number | null = null;
      if (isChefWalking) {
        actionAimDeg = chefWalkAimDeg;
      } else if (isSmithWalking) {
        actionAimDeg = smithWalkAimDeg;
      } else if (isHerbWalking) {
        actionAimDeg = herbWalkAimDeg;
      } else if (isRuneWalking) {
        actionAimDeg = runeWalkAimDeg;
      } else if (!activeFishingVis && !isRemoteFishing && !activeNonFishSkill) {
        if (isAimingWeapon) {
          // Full 16-direction combat aim precision when swinging, firing bow, or casting spells!
          actionAimDeg = quantizeAimDeg(normActDirX, normActDirY);
        } else {
          // Rock-solid 8-direction 5-view walking, strolling, and mounted riding with angular hysteresis!
          actionAimDeg = playerView5.aimDeg;
          facingLeft = playerView5.flipX;
        }
      }

      const equippedLook = isSelf ? equipmentMapToAppearance(this.self.equipment) : p.equipped;
      const cosmeticLook = isSelf ? (this.self.cosmetics ?? p.cosmetics) : p.cosmetics;

      // Show the hero's exact active Axe / Pickaxe (whether equipped or pulled straight from bag!) during swings
      let renderEquippedLook = equippedLook;
      if (isToolSwingSkill && !isDrawingBagTool) {
        const wantPick = activeNonFishSkill === 'mining';
        const activeSkillToolId = p.skillToolTemplateId ?? undefined;
        const curWep = equippedLook?.weapon ?? '';
        const hasMatchingTool = wantPick
          ? curWep.includes('pickaxe')
          : curWep.includes('axe') || curWep.includes('hatchet');
        if (activeSkillToolId) {
          renderEquippedLook = {
            ...(equippedLook ?? {}),
            weapon: activeSkillToolId
          };
        } else if (!hasMatchingTool) {
          let bestBagTool: string | undefined;
          if (isSelf && this.self) {
            let bestTier = -1;
            for (const it of this.self.inventory) {
              if (!it || it.kind !== 'tool') continue;
              const tpl = ITEM_TEMPLATES[it.templateId];
              if (!tpl) continue;
              if (wantPick && tpl.toolKind !== 'pickaxe') continue;
              if (!wantPick && tpl.toolKind !== 'axe') continue;
              const tier = tpl.toolTier ?? 1;
              if (tier > bestTier) {
                bestTier = tier;
                bestBagTool = it.templateId;
              }
            }
          }
          renderEquippedLook = {
            ...(equippedLook ?? {}),
            weapon: bestBagTool ?? (wantPick ? 'bronze_pickaxe' : 'iron_hatchet')
          };
        }
      } else if (activeNonFishSkill === 'herblore' && p.skillAnimVariant === 'forage' && !isDrawingBagTool) {
        const activeShearsId =
          p.skillToolTemplateId ??
          (isSelf ? this.self?.toolBelt?.shears?.templateId : undefined) ??
          'bronze_shears';
        renderEquippedLook = {
          ...(equippedLook ?? {}),
          weapon: activeShearsId
        };
      }

      // Auto-Draw / Auto-Sheath Combat Stance:
      // Stroll peacefully with sword & shield strapped on back -> snap out immediately in combat ->
      // reach back and stow them onto the back ~3.8 seconds after combat ends!
      const WEAPON_SHEATH_DELAY_MS = 3800;
      const WEAPON_SHEATH_ANIM_MS = 220;
      let stance = this.playerCombatStance.get(p.id);
      if (!stance) {
        stance = { lastCombatAt: 0, lastHp: p.hp, wasDrawn: false, sheathAnimUntil: 0 };
        this.playerCombatStance.set(p.id, stance);
      }
      const tookDamageNow = p.hp < stance.lastHp;
      stance.lastHp = p.hp;
      const recentSelfAtk =
        isSelf && this.self.lastAttackAt > 0 && serverNow - this.self.lastAttackAt < WEAPON_SHEATH_DELAY_MS;
      const inActiveCombat =
        !activeMount &&
        !activeFishingVis &&
        !isRemoteFishing &&
        !activeNonFishSkill &&
        (hasLiveAction || isAttackAnim || isBlocking || isManualAiming || isSpellAiming || tookDamageNow);
      if (inActiveCombat) {
        stance.lastCombatAt = now;
      } else if (recentSelfAtk && stance.lastCombatAt === 0) {
        stance.lastCombatAt = now - Math.max(0, serverNow - this.self.lastAttackAt);
      }
      const weaponsDrawn =
        !activeMount &&
        !activeFishingVis &&
        !isRemoteFishing &&
        (isToolSwingSkill ||
          (!activeNonFishSkill &&
            (inActiveCombat || (stance.lastCombatAt > 0 && now - stance.lastCombatAt < WEAPON_SHEATH_DELAY_MS))));
      if (weaponsDrawn && !stance.wasDrawn) {
        stance.wasDrawn = true;
        stance.sheathAnimUntil = 0;
        if (isSelf && equippedLook?.weapon && !isToolSwingSkill) {
          audio.playWeaponSheath(false);
        }
      } else if (!weaponsDrawn && stance.wasDrawn) {
        stance.wasDrawn = false;
        if (!activeMount && !activeFishingVis && !isRemoteFishing && !activeNonFishSkill && equippedLook?.weapon) {
          stance.sheathAnimUntil = now + WEAPON_SHEATH_ANIM_MS;
          if (isSelf) {
            audio.playWeaponSheath(true);
          }
        }
      }
      const isSheathingNow =
        !activeMount &&
        !activeFishingVis &&
        !isRemoteFishing &&
        !activeNonFishSkill &&
        !weaponsDrawn &&
        now < stance.sheathAnimUntil;
      if (isSheathingNow && !actionVisual && !isAttackAnim && !isBlocking) {
        pose = 'sheath_reach';
      }
      const weaponsSheathed = !weaponsDrawn;

      const sprite = getFullCharacterSprite(
        p.classId,
        pose,
        renderEquippedLook,
        cosmeticLook,
        actionAimDeg,
        isAimingWeapon,
        weaponsSheathed
      );

      const craftWalkTile = cookWalkTile ?? smithWalkTile ?? herbWalkTile ?? runeWalkTile;
      const gatherLeanX = gatherSwingVis ? (facingLeft ? -1 : 1) * gatherSwingVis.leanTowardTrunkPx : 0;
      const gatherLeanY = gatherSwingVis ? gatherSwingVis.leanYPx : 0;
      const heroBaseX = (craftWalkTile ? craftWalkTile.x * ts : px) + gatherLeanX;
      const heroBaseY = (craftWalkTile ? craftWalkTile.y * ts : py) + gatherLeanY;
      this.framePlayerAnchors.set(p.id, {
        cx: heroBaseX + ts * 0.5,
        footY: heroBaseY + ts * 0.96
      });
      // Grounded soles are locked directly to row 43 inside characterSprites.ts (torso naturally dips 1px on stride & rises on pass!)
      const drawY =
        (isWizard
          ? heroBaseY - 8 - Math.sin(now / 280 + vp.x) * 2.6 - (isMoving ? 1.8 : 0)
          : heroBaseY) + (actionVisual?.offY ?? 0);

      // Track player idle duration for companion idle sit / nap pose
      let idleTrack = this.playerIdleState.get(p.id);
      if (!idleTrack || Math.hypot(vp.x - idleTrack.x, vp.y - idleTrack.y) > 0.08 || isMoving || isAttackAnim) {
        idleTrack = { x: vp.x, y: vp.y, since: now };
        this.playerIdleState.set(p.id, idleTrack);
      }
      const isPlayerIdleLong = now - idleTrack.since > 6000;

      // Render active Follower Pet with species-accurate 8-directional articulated locomotion!
      const activePetId = isSelf ? (this.self.activePetId ?? p.activePetId) : p.activePetId;
      if (activePetId) {
        const ownerPetDir: PetFacingDir =
          playerFacing.visual === 'N'
            ? 'up'
            : playerFacing.visual === 'NE'
              ? 'up_right'
              : playerFacing.visual === 'E'
                ? 'right'
                : playerFacing.visual === 'SE'
                  ? 'down_right'
                  : playerFacing.visual === 'S'
                    ? 'down'
                    : playerFacing.visual === 'SW'
                      ? 'down_left'
                      : playerFacing.visual === 'W'
                        ? 'left'
                        : 'up_left';
        const prevTrail = this.petTrailPos.get(p.id);
        const petTrail = stepPetTrailState(prevTrail, vp.x, vp.y, ownerPetDir, dtSec);
        this.petTrailPos.set(p.id, petTrail);

        let reaction = this.petReactions.get(p.id) ?? null;
        if (reaction && now - reaction.createdAt >= reaction.durationMs) {
          this.petReactions.delete(p.id);
          reaction = null;
        }
        const isExcited = Boolean(reaction && now - reaction.createdAt < 1050);
        const poseRes = resolvePetRenderState(activePetId, petTrail, now, {
          isPlayerIdleLong,
          isExcited,
          excitedElapsedMs: reaction ? now - reaction.createdAt : 0
        });
        const isNapping = poseRes.pose === 'sleep';
        const { view: petView, flipX: flipHorizontal } = resolvePetSpriteView(
          petTrail.dir,
          isNapping,
          petTrail.faceLeft
        );
        const petCanvas = getPetSpriteCanvas(activePetId, poseRes.pose, petView);
        const sharpPet = this.sharp(petCanvas);
        const petW = ts * 0.8;
        const petH = petW * (20 / 24);
        const petCenterX = (petTrail.x + 0.5) * ts;
        const petDrawX = petCenterX - petW / 2;
        const petGroundY = (petTrail.y + 0.94) * ts;
        const drawTop = petGroundY - petH * 0.94 - poseRes.liftPx;
        const shadowBase =
          petView === 'side' ? 0.23 : petView === 'down_diag' || petView === 'up_diag' ? 0.21 : 0.19;
        const capturedReaction = reaction;
        yItems.push({
          sortY: petGroundY,
          draw: () => {
            if (poseRes.liftPx < 1.5) {
              this.drawGroundedContactShadow(ctx, petCenterX, petGroundY, ts * shadowBase * poseRes.shadowScale, 0.9);
            } else {
              this.drawShadow(ctx, petCenterX, petGroundY, ts * shadowBase * poseRes.shadowScale);
            }
            ctx.save();
            if (flipHorizontal) {
              ctx.translate(petDrawX + petW, drawTop);
              ctx.scale(-1, 1);
              ctx.drawImage(sharpPet, 0, 0, petW, petH);
            } else {
              ctx.drawImage(sharpPet, petDrawX, drawTop, petW, petH);
            }
            ctx.restore();

            // Subtle floating 'z' indicator when resting/napping idle
            if (isNapping) {
              const zPhase = (now / 1400) % 1;
              const zAlpha = Math.sin(zPhase * Math.PI) * 0.78;
              if (zAlpha > 0.08) {
                ctx.save();
                ctx.globalAlpha = zAlpha;
                ctx.font = '700 10px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.fillStyle = '#bae6fd';
                ctx.fillText(zPhase > 0.5 ? 'Z' : 'z', petDrawX + petW * 0.72 + Math.sin(zPhase * 6) * 2, drawTop + 4 - zPhase * 12);
                ctx.restore();
              }
            }

            // Tap-to-pet pixel hearts + charming species reaction bubble!
            if (capturedReaction) {
              const elapsed = now - capturedReaction.createdAt;
              const centerX = petCenterX;
              for (const h of capturedReaction.hearts) {
                const he = elapsed - h.delay;
                if (he < 0 || he > 1100) continue;
                const ht = he / 1100;
                const hx = Math.round(centerX + h.dx + Math.sin(ht * 6) * 2.5);
                const hy = Math.round(drawTop + h.dy - ht * h.speed);
                ctx.save();
                ctx.globalAlpha = Math.max(0, 1 - ht * 1.05);
                ctx.fillStyle = '#fb7185';
                ctx.fillRect(hx - 3, hy - 2, 2, 2);
                ctx.fillRect(hx + 1, hy - 2, 2, 2);
                ctx.fillRect(hx - 4, hy, 8, 2);
                ctx.fillRect(hx - 3, hy + 2, 6, 2);
                ctx.fillRect(hx - 1, hy + 4, 2, 2);
                ctx.fillStyle = '#ffe4e6';
                ctx.fillRect(hx - 2, hy - 1, 1, 1);
                ctx.restore();
              }
              const bAlpha = elapsed > capturedReaction.durationMs - 320
                ? Math.max(0, (capturedReaction.durationMs - elapsed) / 320)
                : 1;
              if (bAlpha > 0.05) {
                ctx.save();
                ctx.globalAlpha = bAlpha;
                ctx.font = '700 10px "Inter", sans-serif';
                const tw = Math.ceil(ctx.measureText(capturedReaction.text).width);
                const bw = tw + 10;
                const bh = 16;
                const bx = Math.round(centerX - bw / 2);
                const by = Math.round(drawTop - 22);
                ctx.fillStyle = 'rgba(20, 16, 12, 0.88)';
                ctx.strokeStyle = '#fb7185';
                ctx.lineWidth = 1.2;
                ctx.fillRect(bx, by, bw, bh);
                ctx.strokeRect(bx, by, bw, bh);
                ctx.fillStyle = '#ffe4e6';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(capturedReaction.text, centerX, by + bh / 2);
                ctx.restore();
              }
            }
          }
        });
      }

      yItems.push({
        sortY: ((craftWalkTile ? craftWalkTile.y : vp.y) + 0.99) * ts,
        draw: () => {
          // Subtle range circle around self when targeting an enemy or actively aiming a ranged shot / ability
          const isBasicMeleeWeighty =
            isWeightyMode &&
            !isSpellAiming &&
            (p.classId === 'knight' || Boolean(this.self && getEquippedSkillingTool(this.self)));
          const previewSpellForRing = activeSpellPreview ? SPELLS[activeSpellPreview.spellId] : null;
          const previewStats = this.self ? computePlayerStats(this.self, this.snapshot?.serverTime) : null;
          const previewGeom =
            previewSpellForRing && (previewSpellForRing.kind === 'aimed_aoe' || previewSpellForRing.kind === 'aoe')
              ? resolveEffectiveSpellGeometry(previewSpellForRing, this.self, previewStats?.aoeRadiusBonus ?? 0)
              : null;
          const hideOuterCircleForShapedReticle = Boolean(
            previewGeom &&
              (previewGeom.shape === 'line' ||
                previewGeom.shape === 'wedge' ||
                previewGeom.shape === 'cone' ||
                previewGeom.shape === 'cross' ||
                previewGeom.castDist === 0)
          );
          if (
            isSelf &&
            !isBasicMeleeWeighty &&
            !hideOuterCircleForShapedReticle &&
            (this.self?.targetId || isManualAiming || isSpellAiming)
          ) {
            const previewSpell = previewSpellForRing;
            const ringRangeTiles =
              previewSpell && previewSpell.range > 0
                ? previewGeom
                  ? previewGeom.castDist + previewGeom.reach
                  : previewSpell.range
                : previewStats
                  ? previewStats.attackRange
                  : getPlayerJobTier(p) === 0
                    ? CLASS_DEFS[p.classId].beginnerAttackRange
                    : CLASS_DEFS[p.classId].attackRange;
            const clsRange = ringRangeTiles * ts;
            ctx.save();
            ctx.strokeStyle = activeSpellPreview
              ? activeSpellPreview.canceling
                ? 'rgba(255, 92, 92, 0.35)'
                : `${previewGeom?.color ?? previewSpell?.color ?? '#f5c95c'}55`
              : isManualAiming
                ? 'rgba(255, 118, 92, 0.28)'
                : p.isAttacking
                  ? 'rgba(130, 232, 152, 0.22)'
                  : 'rgba(235, 190, 102, 0.22)';
            ctx.lineWidth = 1.4;
            ctx.setLineDash([6, 6]);
            ctx.beginPath();
            ctx.arc(px + ts / 2, py + ts / 2, clsRange, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // Brawl Stars-style drag-to-aim ability preview reticle (matches exact server hitbox geometry!)
          if (activeSpellPreview && Math.hypot(activeSpellPreview.aimX, activeSpellPreview.aimY) >= 0.05) {
            const spell = SPELLS[activeSpellPreview.spellId];
            if (spell) {
              const originX = px + ts / 2;
              const originY = py + ts * 0.56;
              const ang = Math.atan2(activeSpellPreview.aimY, activeSpellPreview.aimX);
              const activeMut = this.self ? getActiveSpellMutatorId(this.self, spell.id) : undefined;
              const geom =
                spell.kind === 'aimed_aoe' || spell.kind === 'aoe'
                  ? resolveEffectiveSpellGeometry(spell, this.self, previewStats?.aoeRadiusBonus ?? 0)
                  : null;
              const baseColor = geom?.color ?? spell.color;
              const accent = activeSpellPreview.canceling ? '#ff5c5c' : baseColor;
              const fillStrong = activeSpellPreview.canceling ? 'rgba(255, 84, 84, 0.22)' : `${baseColor}48`;
              const fillSoft = activeSpellPreview.canceling ? 'rgba(255, 84, 84, 0.06)' : `${baseColor}18`;
              const strokeBright = activeSpellPreview.canceling ? 'rgba(255, 130, 130, 0.78)' : accent;

              ctx.save();
              ctx.translate(originX, originY);
              ctx.rotate(ang);

              if (spell.kind === 'blink') {
                // Wall-safe Arcane Blink teleport destination preview matching server raymarch & variable pull distance!
                const blinkRank = this.self ? getSkillRank(this.self, 'wz_blink_mastery') : 0;
                const fullDist = (spell.dashDistance ?? spell.range ?? 3.8) + blinkRank * 0.3;
                const pullDist = fullDist * activeSpellPreview.distanceRatio;
                const sampleBlinkDist = (distCap: number): number => {
                  if (!this.map) return distCap;
                  let bestDist = 0;
                  const samples = 20;
                  for (let i = 1; i <= samples; i++) {
                    const d = (distCap * i) / samples;
                    const cx = vp.x + activeSpellPreview.aimX * d;
                    const cy = vp.y + activeSpellPreview.aimY * d;
                    const ix = Math.floor(cx + 0.5);
                    const iy = Math.floor(cy + 0.5);
                    if (ix < 0 || iy < 0 || ix >= this.map.width || iy >= this.map.height) break;
                    const tile = this.map.tiles[iy][ix];
                    if (tile === 'wall' || tile === 'tree' || tile === 'cliff') break;
                    if (isBoxWalkable(this.map, cx, cy)) {
                      bestDist = d;
                    }
                  }
                  return bestDist;
                };
                const landingTiles = sampleBlinkDist(pullDist);
                const maxLandingTiles = activeSpellPreview.distanceRatio < 0.96 ? sampleBlinkDist(fullDist) : landingTiles;
                const landingPx = landingTiles * ts;
                const maxLandingPx = maxLandingTiles * ts;

                // Subtle max-reach guide tick when aiming a shorter pull
                if (maxLandingPx > landingPx + ts * 0.25) {
                  ctx.save();
                  ctx.globalAlpha = 0.28;
                  ctx.strokeStyle = strokeBright;
                  ctx.lineWidth = 1.4;
                  ctx.setLineDash([4, 6]);
                  ctx.beginPath();
                  ctx.moveTo(landingPx + ts * 0.42, 0);
                  ctx.lineTo(maxLandingPx, 0);
                  ctx.stroke();
                  ctx.setLineDash([]);
                  ctx.beginPath();
                  ctx.arc(maxLandingPx, 0, ts * 0.22, -Math.PI * 0.42, Math.PI * 0.42);
                  ctx.stroke();
                  ctx.restore();
                }

                // Glowing teleport ray
                ctx.strokeStyle = strokeBright;
                ctx.lineWidth = 2;
                ctx.setLineDash([6, 6]);
                ctx.beginPath();
                ctx.moveTo(ts * 0.34, 0);
                ctx.lineTo(Math.max(ts * 0.34, landingPx), 0);
                ctx.stroke();
                ctx.setLineDash([]);

                // Concentric arcane portal landing ring
                const portalR = ts * 0.42;
                const innerR = ts * 0.22 + Math.sin(now / 140) * 2;
                const grad = ctx.createRadialGradient(landingPx, 0, innerR * 0.3, landingPx, 0, portalR);
                grad.addColorStop(0, fillStrong);
                grad.addColorStop(0.75, fillSoft);
                grad.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(landingPx, 0, portalR, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = strokeBright;
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                ctx.arc(landingPx, 0, portalR, 0, Math.PI * 2);
                ctx.stroke();

                ctx.lineWidth = 1.4;
                ctx.setLineDash([4, 4]);
                ctx.beginPath();
                ctx.arc(landingPx, 0, innerR, 0, Math.PI * 2);
                ctx.stroke();
                ctx.setLineDash([]);

                // Center teleport star dot
                ctx.fillStyle = strokeBright;
                ctx.beginPath();
                ctx.arc(landingPx, 0, 4, 0, Math.PI * 2);
                ctx.fill();
              } else if (spell.kind === 'dodge_roll') {
                // Step / Dodge Roll directional dash path scaled smoothly by pull distanceRatio!
                const isRangerRoll = spell.id === 'ranger_dodge_roll';
                const isBeginnerStep = spell.id === 'beginner_nimble_step';
                const rollRank = this.self
                  ? isRangerRoll
                    ? getSkillRank(this.self, 'rg_roll_mastery')
                    : isBeginnerStep
                      ? getSkillRank(this.self, 'bg_step_mastery')
                      : 0
                  : 0;
                const fullDashTiles = (spell.dashDistance ?? spell.range ?? 3.2) + rollRank * (isRangerRoll ? 0.3 : 0.25);
                const dashTiles = fullDashTiles * activeSpellPreview.distanceRatio;
                const baseSec = isRangerRoll ? 0.24 : 0.21;
                const simDashEnd = (distTiles: number, durSec: number): number => {
                  let endDx = activeSpellPreview.aimX * distTiles;
                  let endDy = activeSpellPreview.aimY * distTiles;
                  if (this.map) {
                    let simX = vp.x;
                    let simY = vp.y;
                    const steps = 8;
                    const stepSec = durSec / steps;
                    const speed = distTiles / durSec;
                    for (let i = 0; i < steps; i++) {
                      const next = moveContinuous(
                        this.map,
                        simX,
                        simY,
                        activeSpellPreview.aimX,
                        activeSpellPreview.aimY,
                        stepSec,
                        speed
                      );
                      simX = next.x;
                      simY = next.y;
                    }
                    endDx = simX - vp.x;
                    endDy = simY - vp.y;
                  }
                  return Math.max(ts * 0.45, Math.hypot(endDx, endDy) * ts);
                };
                const dashPx = simDashEnd(dashTiles, baseSec * (0.55 + 0.45 * activeSpellPreview.distanceRatio));
                const maxDashPx = activeSpellPreview.distanceRatio < 0.96 ? simDashEnd(fullDashTiles, baseSec) : dashPx;
                const halfLane = ts * 0.22;

                // Subtle max-reach guide tick when pulling a short micro-hop
                if (maxDashPx > dashPx + ts * 0.25) {
                  ctx.save();
                  ctx.globalAlpha = 0.26;
                  ctx.strokeStyle = strokeBright;
                  ctx.lineWidth = 1.4;
                  ctx.setLineDash([4, 6]);
                  ctx.beginPath();
                  ctx.moveTo(dashPx + ts * 0.34, 0);
                  ctx.lineTo(maxDashPx, 0);
                  ctx.stroke();
                  ctx.setLineDash([]);
                  ctx.beginPath();
                  ctx.arc(maxDashPx, 0, ts * 0.2, -Math.PI * 0.4, Math.PI * 0.4);
                  ctx.stroke();
                  ctx.restore();
                }

                // Soft glowing dash lane
                const grad = ctx.createLinearGradient(ts * 0.25, 0, dashPx, 0);
                grad.addColorStop(0, fillSoft);
                grad.addColorStop(0.7, fillStrong);
                grad.addColorStop(1, fillSoft);
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.moveTo(ts * 0.25, -halfLane);
                ctx.lineTo(dashPx, -halfLane);
                ctx.lineTo(dashPx, halfLane);
                ctx.lineTo(ts * 0.25, halfLane);
                ctx.closePath();
                ctx.fill();

                ctx.strokeStyle = strokeBright;
                ctx.lineWidth = 1.8;
                ctx.setLineDash([7, 5]);
                ctx.beginPath();
                ctx.moveTo(ts * 0.3, 0);
                ctx.lineTo(dashPx, 0);
                ctx.stroke();
                ctx.setLineDash([]);

                // Crisp forward speed chevrons along the pull path (adapts to short/full hop)
                ctx.strokeStyle = strokeBright;
                ctx.lineWidth = 2.2;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                const chevCount = dashPx < ts * 1.45 ? 1 : dashPx < ts * 2.25 ? 2 : 3;
                for (let i = 1; i <= chevCount; i++) {
                  const cx = ts * 0.28 + ((dashPx - ts * 0.5) * i) / (chevCount + 0.45);
                  ctx.beginPath();
                  ctx.moveTo(cx - 5, -6);
                  ctx.lineTo(cx + 3, 0);
                  ctx.lineTo(cx - 5, 6);
                  ctx.stroke();
                }

                // Crisp emerald landing ring
                const landR = ts * 0.34;
                ctx.fillStyle = fillSoft;
                ctx.strokeStyle = strokeBright;
                ctx.lineWidth = 2.1;
                ctx.beginPath();
                ctx.arc(dashPx, 0, landR, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
              } else if (spell.kind === 'fan_shot') {
                // Multi-arrow fan spread (e.g. Ranger Arrow Volley — 5 rays across fanSpreadDeg)
                const rangePx = Math.max(3, spell.range) * ts;
                const count = spell.fanCount ?? 5;
                const spreadRad = ((spell.fanSpreadDeg ?? 44) * Math.PI) / 180;
                const halfSpread = spreadRad / 2;

                const grad = ctx.createRadialGradient(0, 0, ts * 0.3, 0, 0, rangePx);
                grad.addColorStop(0, fillStrong);
                grad.addColorStop(0.8, fillSoft);
                grad.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.arc(0, 0, rangePx, -halfSpread, halfSpread);
                ctx.closePath();
                ctx.fill();

                ctx.strokeStyle = strokeBright;
                ctx.lineWidth = 1.6;
                ctx.setLineDash([7, 5]);
                for (let i = 0; i < count; i++) {
                  const frac = count === 1 ? 0 : i / (count - 1) - 0.5;
                  const rayAng = frac * spreadRad;
                  ctx.beginPath();
                  ctx.moveTo(Math.cos(rayAng) * ts * 0.35, Math.sin(rayAng) * ts * 0.35);
                  ctx.lineTo(Math.cos(rayAng) * rangePx, Math.sin(rayAng) * rangePx);
                  ctx.stroke();
                }
                ctx.setLineDash([]);

                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(0, 0, rangePx, -halfSpread, halfSpread);
                ctx.stroke();
              } else if (geom && geom.shape === 'line') {
                // Straight narrow spear-beam corridor (Knight Aegis Strike — piercing beam + mutator variants!)
                const lenPx = geom.reach * ts;
                const halfW = (geom.lineWidth * 0.5) * ts;
                const tipHead = Math.min(ts * 0.42, halfW * 1.15);

                const grad = ctx.createLinearGradient(ts * 0.2, 0, lenPx, 0);
                grad.addColorStop(0, fillStrong);
                grad.addColorStop(0.75, fillSoft);
                grad.addColorStop(1, fillStrong);
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.moveTo(ts * 0.2, -halfW);
                ctx.lineTo(lenPx - tipHead, -halfW);
                ctx.lineTo(lenPx, 0);
                ctx.lineTo(lenPx - tipHead, halfW);
                ctx.lineTo(ts * 0.2, halfW);
                ctx.closePath();
                ctx.fill();

                ctx.strokeStyle = strokeBright;
                ctx.lineWidth = 2.2;
                ctx.stroke();

                // Twin inner platinum rails for Cleaver, or crisp center spear spine
                ctx.lineWidth = activeMut === 'kn_mut_wave_pierce' ? 1.8 : 1.5;
                ctx.setLineDash([7, 5]);
                if (activeMut === 'kn_mut_wave_pierce') {
                  for (const railY of [-halfW * 0.45, halfW * 0.45]) {
                    ctx.beginPath();
                    ctx.moveTo(ts * 0.28, railY);
                    ctx.lineTo(lenPx - tipHead * 0.6, railY);
                    ctx.stroke();
                  }
                } else {
                  ctx.beginPath();
                  ctx.moveTo(ts * 0.28, 0);
                  ctx.lineTo(lenPx - 4, 0);
                  ctx.stroke();
                }
                ctx.setLineDash([]);

                // Solar mutator: glowing 4-point solar diamond starburst marker at far beam tip!
                if (geom.tipExplosionRadius) {
                  const burstR = geom.tipExplosionRadius * ts;
                  ctx.fillStyle = fillSoft;
                  ctx.strokeStyle = strokeBright;
                  ctx.lineWidth = 1.9;
                  ctx.beginPath();
                  for (let i = 0; i < 8; i++) {
                    const a = (i * Math.PI) / 4;
                    const rr = i % 2 === 0 ? burstR : burstR * 0.56;
                    const dx = lenPx + Math.cos(a) * rr;
                    const dy = Math.sin(a) * rr;
                    if (i === 0) ctx.moveTo(dx, dy);
                    else ctx.lineTo(dx, dy);
                  }
                  ctx.closePath();
                  ctx.fill();
                  ctx.stroke();
                }
              } else if (geom && geom.shape === 'wedge') {
                // Jagged V-wedge earth fissure (Berserker Crimson Rend — cracks fanning outward, ZERO projectile!)
                const reachPx = geom.reach * ts;
                const halfSpread = ((geom.coneAngleDeg * 0.5) * Math.PI) / 180;
                const grad = ctx.createRadialGradient(0, 0, ts * 0.25, 0, 0, reachPx);
                grad.addColorStop(0, fillStrong);
                grad.addColorStop(0.7, fillSoft);
                grad.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                // Jagged sawtooth far edge instead of a smooth arc!
                const teeth = 9;
                for (let i = 0; i <= teeth; i++) {
                  const a = -halfSpread + (i / teeth) * halfSpread * 2;
                  const jag = i % 2 === 0 ? 1 : 0.88;
                  ctx.lineTo(Math.cos(a) * reachPx * jag, Math.sin(a) * reachPx * jag);
                }
                ctx.closePath();
                ctx.fill();

                ctx.strokeStyle = strokeBright;
                ctx.lineWidth = 2.2;
                ctx.stroke();

                // Jagged inner fissure preview lines (3 base, 5 Artery, or X-scythe for Reave!)
                const fissures = activeMut === 'bsk_mut_rend_artery' ? [-0.82, -0.42, 0, 0.42, 0.82] : [-0.6, 0, 0.6];
                ctx.lineWidth = 1.6;
                for (const frac of fissures) {
                  const fa = frac * halfSpread;
                  ctx.beginPath();
                  ctx.moveTo(Math.cos(fa) * ts * 0.3, Math.sin(fa) * ts * 0.3);
                  for (let seg = 1; seg <= 4; seg++) {
                    const tSeg = seg / 4;
                    const dist = ts * 0.3 + (reachPx * 0.92 - ts * 0.3) * tSeg;
                    const perpOff = (seg % 2 === 0 ? -1 : 1) * 4.5;
                    ctx.lineTo(
                      Math.cos(fa) * dist - Math.sin(fa) * perpOff,
                      Math.sin(fa) * dist + Math.cos(fa) * perpOff
                    );
                  }
                  ctx.stroke();
                }
              } else if (geom && geom.shape === 'cone') {
                // Strictly frontal sweeping fan arc (Knight Radiant Cleave 135° / Beginner Bash 105° — NO circle!)
                const reachPx = geom.reach * ts;
                const halfSpread = ((geom.coneAngleDeg * 0.5) * Math.PI) / 180;
                const grad = ctx.createRadialGradient(0, 0, ts * 0.25, 0, 0, reachPx);
                grad.addColorStop(0, fillSoft);
                grad.addColorStop(0.55, fillStrong);
                grad.addColorStop(1, fillSoft);
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.arc(0, 0, reachPx, -halfSpread, halfSpread);
                ctx.closePath();
                ctx.fill();

                ctx.strokeStyle = strokeBright;
                ctx.lineWidth = 2.4;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.arc(0, 0, reachPx, -halfSpread, halfSpread);
                ctx.closePath();
                ctx.stroke();

                // Sweeping inner crescent guide showing the 1-way blade path!
                ctx.lineWidth = 1.6;
                ctx.setLineDash([6, 4]);
                ctx.beginPath();
                ctx.arc(0, 0, reachPx * 0.72, -halfSpread * 0.85, halfSpread * 0.85);
                ctx.stroke();
                ctx.setLineDash([]);
              } else if (geom && geom.shape === 'cross') {
                // Giant world-aligned Cathedral Cross (+) for Paladin Holy Smite!
                const castDistPx = geom.castDist * ts;
                const armLen = geom.reach * ts;
                const halfArmW = (geom.crossArmWidth * 0.5) * ts;

                // Aim tether from Paladin to Cross impact center
                ctx.strokeStyle = strokeBright;
                ctx.lineWidth = 1.6;
                ctx.setLineDash([5, 5]);
                ctx.beginPath();
                ctx.moveTo(ts * 0.3, 0);
                ctx.lineTo(castDistPx, 0);
                ctx.stroke();
                ctx.setLineDash([]);

                // Un-rotate at landing center so the Cathedral Cross matches exact server N/S/E/W hitbox!
                ctx.save();
                ctx.translate(castDistPx, 0);
                ctx.rotate(-ang);

                ctx.beginPath();
                ctx.moveTo(-halfArmW, -armLen);
                ctx.lineTo(halfArmW, -armLen);
                ctx.lineTo(halfArmW, -halfArmW);
                ctx.lineTo(armLen, -halfArmW);
                ctx.lineTo(armLen, halfArmW);
                ctx.lineTo(halfArmW, halfArmW);
                ctx.lineTo(halfArmW, armLen);
                ctx.lineTo(-halfArmW, armLen);
                ctx.lineTo(-halfArmW, halfArmW);
                ctx.lineTo(-armLen, halfArmW);
                ctx.lineTo(-armLen, -halfArmW);
                ctx.lineTo(-halfArmW, -halfArmW);
                ctx.closePath();
                ctx.fillStyle = fillStrong;
                ctx.fill();
                ctx.strokeStyle = strokeBright;
                ctx.lineWidth = 2.4;
                ctx.stroke();

                // Sacred center diamond at cross intersection
                ctx.fillStyle = strokeBright;
                ctx.beginPath();
                ctx.moveTo(0, -7);
                ctx.lineTo(7, 0);
                ctx.lineTo(0, 7);
                ctx.lineTo(-7, 0);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
              } else if (spell.kind === 'aimed_aoe' || spell.kind === 'aoe') {
                // Circle AoE (Berserker Whirlwind centered on self, Cleave Whirl mutator, Wizard Starfall, Pyro Meteor, Bonk)
                const castDistPx = (geom ? geom.castDist : spell.range <= 2.6 ? 1.1 : Math.min(3.5, spell.range)) * ts;
                const aoePx = Math.max(1.2, geom ? geom.reach : spell.aoeRadius) * ts;

                if (castDistPx > 4) {
                  ctx.strokeStyle = strokeBright;
                  ctx.lineWidth = 1.8;
                  ctx.setLineDash([6, 5]);
                  ctx.beginPath();
                  ctx.moveTo(ts * 0.3, 0);
                  ctx.lineTo(castDistPx, 0);
                  ctx.stroke();
                  ctx.setLineDash([]);
                }

                const grad = ctx.createRadialGradient(castDistPx, 0, aoePx * 0.15, castDistPx, 0, aoePx);
                grad.addColorStop(0, fillStrong);
                grad.addColorStop(0.82, fillSoft);
                grad.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(castDistPx, 0, aoePx, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = strokeBright;
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                ctx.arc(castDistPx, 0, aoePx, 0, Math.PI * 2);
                ctx.stroke();

                // Spinning directional arcs for self-centered 360° cyclones (Whirlwind / Cleave Whirl)
                if (castDistPx <= 4) {
                  const spinA = (now / 260) % (Math.PI * 2);
                  ctx.lineWidth = 2.4;
                  for (let k = 0; k < 4; k++) {
                    const a0 = spinA + (k * Math.PI) / 2;
                    ctx.beginPath();
                    ctx.arc(0, 0, aoePx * 0.78, a0, a0 + 0.72);
                    ctx.stroke();
                  }
                } else {
                  // Center impact crosshair dot
                  ctx.fillStyle = strokeBright;
                  ctx.beginPath();
                  ctx.arc(castDistPx, 0, 4.5, 0, Math.PI * 2);
                  ctx.fill();
                }
              } else {
                // Skillshot beam corridor (Arcane Bolt, Aegis Wave, Piercing Shot, Frost Orb + splash ring)
                const rangePx = Math.max(2.5, spell.range) * ts;
                const halfNear = Math.max(ts * 0.16, (spell.projectileRadius ?? 0.48) * ts * 0.38);
                const halfFar = Math.max(ts * 0.24, (spell.projectileRadius ?? 0.48) * ts * 0.56);

                const grad = ctx.createLinearGradient(ts * 0.3, 0, rangePx, 0);
                grad.addColorStop(0, fillStrong);
                grad.addColorStop(0.8, fillSoft);
                grad.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.moveTo(ts * 0.3, -halfNear);
                ctx.lineTo(rangePx, -halfFar);
                ctx.lineTo(rangePx, halfFar);
                ctx.lineTo(ts * 0.3, halfNear);
                ctx.closePath();
                ctx.fill();

                ctx.strokeStyle = strokeBright;
                ctx.lineWidth = 2;
                ctx.setLineDash([8, 5]);
                ctx.beginPath();
                ctx.moveTo(ts * 0.36, 0);
                ctx.lineTo(rangePx, 0);
                ctx.stroke();
                ctx.setLineDash([]);

                if (spell.aoeRadius > 0) {
                  // Splash explosion blast ring at tip (e.g. Frost Orb radius 2.2!)
                  const blastPx = spell.aoeRadius * ts;
                  ctx.fillStyle = fillSoft;
                  ctx.strokeStyle = strokeBright;
                  ctx.lineWidth = 2;
                  ctx.beginPath();
                  ctx.arc(rangePx, 0, blastPx, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.stroke();
                } else {
                  // Crisp directional tip arrow / piercing lance head
                  ctx.fillStyle = strokeBright;
                  ctx.beginPath();
                  ctx.moveTo(rangePx + 7, 0);
                  ctx.lineTo(rangePx - 6, -6);
                  ctx.lineTo(rangePx - 3, 0);
                  ctx.lineTo(rangePx - 6, 6);
                  ctx.closePath();
                  ctx.fill();
                  if (spell.pierce) {
                    ctx.strokeStyle = strokeBright;
                    ctx.lineWidth = 1.8;
                    ctx.beginPath();
                    ctx.moveTo(rangePx - 14, -6);
                    ctx.lineTo(rangePx - 5, 0);
                    ctx.lineTo(rangePx - 14, 6);
                    ctx.stroke();
                  }
                }
              }

              ctx.restore();
            }
          } else if (isManualAiming && Math.hypot(aimX, aimY) >= 0.05) {
            // Brawl Stars-style decoupled 360-degree basic attack aim indicator (melee cone for Knight, aim beam for Wizard/Ranger)
            const originX = px + ts / 2;
            const originY = py + ts * 0.56;
            const ang = Math.atan2(aimY, aimX);
            const holdingTool = Boolean(this.self && getEquippedSkillingTool(this.self));
            const liveRange = this.self
              ? computePlayerStats(this.self, this.snapshot?.serverTime).attackRange
              : getPlayerJobTier(p) === 0
                ? CLASS_DEFS[p.classId].beginnerAttackRange
                : CLASS_DEFS[p.classId].attackRange;
            const clsRange = liveRange * ts;

            ctx.save();
            ctx.translate(originX, originY);
            ctx.rotate(ang);

            if (p.classId === 'knight' || holdingTool) {
              // Clean minimal melee directional rim (keeps Knight's sword & arm swings completely unobstructed!)
              const halfCone = 0.72;
              if (isWeightyMode) {
                ctx.strokeStyle = 'rgba(254, 240, 138, 0.56)';
                ctx.lineWidth = 2;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.arc(0, 0, clsRange * 0.94, -halfCone, halfCone);
                ctx.stroke();

                // Crisp small directional tick at outer reach
                ctx.fillStyle = 'rgba(254, 240, 138, 0.85)';
                ctx.beginPath();
                ctx.moveTo(clsRange * 0.94 + 5, 0);
                ctx.lineTo(clsRange * 0.94 - 2, -4);
                ctx.lineTo(clsRange * 0.94 - 2, 4);
                ctx.closePath();
                ctx.fill();
              } else {
                const grad = ctx.createRadialGradient(0, 0, ts * 0.25, 0, 0, clsRange);
                grad.addColorStop(0, 'rgba(255, 110, 82, 0.32)');
                grad.addColorStop(0.75, 'rgba(253, 211, 77, 0.22)');
                grad.addColorStop(1, 'rgba(253, 211, 77, 0.06)');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.arc(0, 0, clsRange, -halfCone, halfCone);
                ctx.closePath();
                ctx.fill();

                ctx.strokeStyle = 'rgba(254, 240, 138, 0.82)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(0, 0, clsRange, -halfCone, halfCone);
                ctx.stroke();
              }
            } else {
              // Wizard / Ranger directional aim corridor + range reticle
              const halfNear = ts * 0.16;
              const halfFar = ts * 0.28;
              const grad = ctx.createLinearGradient(ts * 0.3, 0, clsRange, 0);
              grad.addColorStop(0, 'rgba(255, 115, 86, 0.36)');
              grad.addColorStop(0.72, 'rgba(253, 211, 77, 0.22)');
              grad.addColorStop(1, 'rgba(253, 211, 77, 0.05)');
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.moveTo(ts * 0.3, -halfNear);
              ctx.lineTo(clsRange, -halfFar);
              ctx.lineTo(clsRange, halfFar);
              ctx.lineTo(ts * 0.3, halfNear);
              ctx.closePath();
              ctx.fill();

              ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
              ctx.lineWidth = 1.8;
              ctx.setLineDash([7, 5]);
              ctx.beginPath();
              ctx.moveTo(ts * 0.36, 0);
              ctx.lineTo(clsRange, 0);
              ctx.stroke();
              ctx.setLineDash([]);

              // Crisp glowing range crosshair ring at aim tip
              ctx.strokeStyle = 'rgba(254, 240, 138, 0.92)';
              ctx.fillStyle = 'rgba(255, 92, 74, 0.26)';
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.arc(clsRange, 0, ts * 0.2, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            }
            ctx.restore();
          }

          if (isWizard) {
            const hoverPhase = Math.sin(now / 280 + vp.x);
            const shadowRx = ts * (0.3 - hoverPhase * 0.025);
            this.drawShadow(ctx, heroBaseX + ts / 2, heroBaseY + ts - 2, shadowRx);
            ctx.strokeStyle = isMoving ? 'rgba(115, 215, 255, 0.58)' : 'rgba(115, 215, 255, 0.3)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(heroBaseX + ts / 2, heroBaseY + ts - 2, shadowRx + 4, (shadowRx + 4) * 0.4, 0, 0, Math.PI * 2);
            ctx.stroke();
          } else if (actionVisual?.pose === 'bonk_leap') {
            this.drawShadow(ctx, heroBaseX + ts / 2, heroBaseY + ts - 1, ts * 0.22);
          } else {
            this.drawGroundedContactShadow(ctx, heroBaseX + ts / 2, Math.round(heroBaseY + ts * 0.96), ts * 0.3);
          }

          // Sleek directional aim chevron around self's ground ring (stays clear of the 1.5x hero's boots & blade)
          if (isSelf && Math.hypot(aimX, aimY) >= 0.05) {
            const ang = Math.atan2(aimY, aimX);
            const isHighlightedAim = isManualAiming || isSpellAiming;
            const distFromCenter = ts * (isHighlightedAim ? 0.68 : 0.62);
            const cx = heroBaseX + ts / 2 + Math.cos(ang) * distFromCenter;
            const cy = heroBaseY + ts * 0.72 + Math.sin(ang) * (distFromCenter * 0.72);
            const activeSpellColor = activeSpellPreview
              ? activeSpellPreview.canceling
                ? '#ff5c5c'
                : (SPELLS[activeSpellPreview.spellId]?.color ?? '#f5c95c')
              : null;
            ctx.save();
            ctx.globalAlpha = isHighlightedAim ? 0.92 : 0.58;
            ctx.translate(cx, cy);
            ctx.rotate(ang);
            ctx.fillStyle = activeSpellColor ?? (isManualAiming ? '#fde047' : 'rgba(247, 218, 128, 0.85)');
            ctx.strokeStyle = isHighlightedAim ? '#fef08a' : 'rgba(28, 20, 15, 0.85)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(isHighlightedAim ? 7 : 5, 0);
            ctx.lineTo(-3.5, isHighlightedAim ? -4.5 : -3.5);
            ctx.lineTo(-1.5, 0);
            ctx.lineTo(-3.5, isHighlightedAim ? 4.5 : 3.5);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          if (this.showThirdJobAura && p.thirdJob && THIRD_JOB_DEFS[p.thirdJob]) {
            const thirdDef = THIRD_JOB_DEFS[p.thirdJob];
            const pulse = 0.5 + 0.5 * Math.sin(now / 320);
            const ringR = ts * 0.48 + pulse * 1.8;
            ctx.save();
            ctx.globalAlpha = 0.36 + pulse * 0.24;
            ctx.strokeStyle = thirdDef.color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(heroBaseX + ts / 2, heroBaseY + ts - 1, ringR, ringR * 0.42, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 0.22 + pulse * 0.16;
            ctx.strokeStyle = '#fef9c3';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(
              heroBaseX + ts / 2,
              heroBaseY + ts - 1,
              ringR * 0.78,
              ringR * 0.32,
              0,
              0,
              Math.PI * 2
            );
            ctx.stroke();
            ctx.restore();
          }

          if (p.weaponUpgrade >= 5) {
            const auraR = ts * 0.42 + Math.sin(now / 210) * 2;
            ctx.strokeStyle = p.weaponUpgrade >= 8 ? 'rgba(255, 213, 79, 0.85)' : 'rgba(130, 215, 255, 0.65)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(heroBaseX + ts / 2, heroBaseY + ts - 1, auraR, auraR * 0.42, 0, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Exact 1.5x draw scale locks our 48x48 hero pixels 1:1 with Lutik's 32x32 world tiles & monsters!
          // Soles sit flush on py + ts * 0.975 directly inside the contact shadow core so boots never look floating!
          const spriteDrawSize = ts * 1.5;
          const heroCenterY = drawY + ts * 0.34;
          const heroSpriteTopY = drawY + ts * 0.975 - spriteDrawSize * (43.5 / 48);

          if (p.shieldHp > 0) {
            ctx.strokeStyle = 'rgba(115, 179, 255, 0.85)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(heroBaseX + ts / 2, heroCenterY - (isWizard ? 4 : 0), ts * 0.56, 0, Math.PI * 2);
            ctx.stroke();
          }

          const sharpHeroSprite = this.sharp(sprite);
          const heroSharpScale = sharpHeroSprite.height / Math.max(1, sprite.height);

          // True 2.5D upward-cast layering: draw floating net, bobber, ripples, water splashes, and
          // water-bound cast line BEHIND the hero sprite when fishing northward so nothing draws over the hero's head!
          if (!activeMount && fishWaterTarget?.behindHero) {
            drawPlayerFishingPass(
              {
                ctx,
                ts,
                px,
                py,
                spriteDrawSize,
                heroSpriteTopY,
                facingLeft,
                pose,
                now,
                fv: activeFishingVis,
                rodId: activeFishingVis?.toolTemplateId ?? p.skillToolTemplateId ?? equippedLook?.weapon ?? '',
                pondX: fishWaterTarget.pondX,
                pondY: fishWaterTarget.pondY,
                behindHero: true
              },
              'behind'
            );
          }

          ctx.save();
          if (isInvuln) {
            ctx.globalAlpha = 0.62 + 0.2 * Math.sin(now / 35);
          }
          if (activeMount) {
            const mountView = playerView5.view;
            const mountFlipX = playerView5.flipX;
            const isFlyingMount = activeMount.id === 'rift_drake' || activeMount.id === 'magma_drake';
            const gallopBob = isMoving
              ? isFlyingMount
                ? Math.sin(now / 150 + vp.x) * 3.0
                : Math.abs(Math.sin(loco.distAccum * Math.PI * 2.6)) * 1.6
              : isFlyingMount
                ? Math.sin(now / 320 + vp.x) * 2.2
                : Math.sin(now / 420 + vp.x) * 0.6;
            const mountFrame = (
              isFlyingMount
                ? Math.floor(now / (isMoving ? 115 : 210)) % 4
                : isMoving
                  ? Math.floor(loco.distAccum * 5.2) % 4
                  : 0
            ) as MountStrideFrame;
            const mountCanvas = getMountSpriteCanvas(activeMount.id, mountFrame, mountView);
            const sharpMount = this.sharp(mountCanvas);
            const seat = getMountSeatLayout(activeMount.id, mountView);
            const mountW = ts * seat.scale;
            const mountH = mountW * (mountCanvas.height / Math.max(1, mountCanvas.width));
            const mountX = px + (ts - mountW) / 2;
            const mountY = py + ts - mountH + 4 - gallopBob;

            const riderSize = ts * 1.24;
            const riderCropFrac = 0.84;
            const riderDrawH = riderSize * riderCropFrac;
            const seatBackOffset = mountW * seat.seatBackFrac;
            const riderX =
              px + (ts - riderSize) / 2 + (mountFlipX ? seatBackOffset : -seatBackOffset);
            const saddleY = mountY + mountH * seat.seatRowFrac;
            const riderY = saddleY - riderSize * 0.68;

            // 1. Ground shadow sized cleanly to mount perspective
            const shadowRad = mountView === 'down' || mountView === 'up' ? ts * 0.36 : ts * 0.46;
            this.drawShadow(ctx, px + ts / 2, py + ts * 0.96, shadowRad);

            const drawMountSprite = () => {
              ctx.save();
              if (mountFlipX) {
                ctx.translate(mountX + mountW, mountY);
                ctx.scale(-1, 1);
                ctx.drawImage(sharpMount, 0, 0, mountW, mountH);
              } else {
                ctx.drawImage(sharpMount, mountX, mountY, mountW, mountH);
              }
              ctx.restore();
            };

            const drawSeatedRider = () => {
              const riderPadPx = riderSize * (CHARACTER_SPRITE_PAD / CHARACTER_SPRITE_BODY_SIZE);
              const riderFullW = riderSize + riderPadPx * 2;
              const riderSrcH = Math.round(CHARACTER_SPRITE_PAD + CHARACTER_SPRITE_BODY_SIZE * riderCropFrac) * heroSharpScale;
              const riderFullH = riderPadPx + riderDrawH;
              const riderFlipX = actionAimDeg === -90 || actionAimDeg === 90 ? false : mountFlipX;
              ctx.save();
              if (riderFlipX) {
                ctx.translate(riderX + riderSize + riderPadPx, riderY - riderPadPx);
                ctx.scale(-1, 1);
                ctx.drawImage(sharpHeroSprite, 0, 0, sharpHeroSprite.width, riderSrcH, 0, 0, riderFullW, riderFullH);
              } else {
                ctx.drawImage(
                  sharpHeroSprite,
                  0,
                  0,
                  sharpHeroSprite.width,
                  riderSrcH,
                  riderX - riderPadPx,
                  riderY - riderPadPx,
                  riderFullW,
                  riderFullH
                );
              }
              ctx.restore();
            };

            // Layer mount & seated rider according to viewing direction (on North/NE/NW the hero sits in front of the mount!)
            if (seat.riderInFront) {
              drawMountSprite();
              drawSeatedRider();
            } else {
              drawSeatedRider();
              drawMountSprite();
            }
          } else {
            const drawFacingLeft =
              actionAimDeg === -90 || actionAimDeg === 90
                ? false
                : actionVisual?.spinFlip
                  ? !facingLeft
                  : facingLeft;
            const drawPx = heroBaseX + (actionVisual?.offX ?? 0);
            const spriteX = drawPx - (spriteDrawSize - ts) / 2;
            const padPx = spriteDrawSize * (CHARACTER_SPRITE_PAD / CHARACTER_SPRITE_BODY_SIZE);
            const fullDrawSize = spriteDrawSize + padPx * 2;
            if (drawFacingLeft) {
              ctx.translate(spriteX + spriteDrawSize + padPx, heroSpriteTopY - padPx);
              ctx.scale(-1, 1);
              ctx.drawImage(sharpHeroSprite, 0, 0, fullDrawSize, fullDrawSize);
            } else {
              ctx.drawImage(sharpHeroSprite, spriteX - padPx, heroSpriteTopY - padPx, fullDrawSize, fullDrawSize);
            }
          }
          ctx.restore();

          // Hero-attached choreography overlays for Circle, Focus, and Mage Channel!
          if (actionVisual?.overlay) {
            const hcx = px + ts / 2;
            const hcy = heroCenterY;
            const op = actionVisual.progress;
            const pxUnit = Math.max(2, Math.round(ts / 24));
            ctx.save();
            if (actionVisual.overlay === 'circle_salute') {
              // Crisp golden star-glint flashing at tip of the saluted upright blade + gathering light motes!
              const glintR = Math.round(ts * (0.2 + Math.sin(op * Math.PI * 3) * 0.06));
              const tipY = Math.round(heroSpriteTopY + spriteDrawSize * 0.08);
              ctx.fillStyle = '#facc15';
              ctx.fillRect(Math.round(hcx - glintR), tipY - pxUnit / 2, glintR * 2, pxUnit);
              ctx.fillRect(Math.round(hcx - pxUnit / 2), tipY - glintR, pxUnit, glintR * 2);
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(Math.round(hcx - pxUnit), tipY - pxUnit, pxUnit * 2, pxUnit * 2);
              // 4 golden pixel motes spiraling inward toward the raised sword!
              for (let m = 0; m < 4; m++) {
                const mang = op * Math.PI * 4 + (m * Math.PI) / 2;
                const dist = ts * (0.62 - op * 0.42);
                const mx = Math.round(hcx + Math.cos(mang) * dist);
                const my = Math.round(tipY + ts * 0.25 + Math.sin(mang) * dist * 0.45);
                ctx.fillStyle = m % 2 === 0 ? '#fef08a' : '#ffffff';
                ctx.fillRect(mx, my, pxUnit, pxUnit);
              }
            } else if (actionVisual.overlay === 'circle_plunge') {
              // Stepped pixel-art golden ground-plunge ring + sunlit flash at boots!
              const pulseAlpha = Math.max(0, 1 - op) * 0.94;
              ctx.globalAlpha = pulseAlpha;
              drawPixelRing(ctx, hcx, py + ts * 0.9, ts * (0.45 + op * 0.6), '#facc15', pxUnit, 0.42, 2);
              drawPixelRing(ctx, hcx, py + ts * 0.9, ts * (0.3 + op * 0.36), '#ffffff', pxUnit, 0.42, 1);
            } else if (actionVisual.overlay === 'focus') {
              // Converging inward emerald-teal pixel wind lines locking onto the Bowman's aimed arrowhead!
              const fade = Math.sin(op * Math.PI);
              ctx.globalAlpha = Math.max(0.2, fade * 0.95);
              const tipX = hcx + normActDirX * ts * 0.46;
              const tipY = hcy + normActDirY * ts * 0.44 - ts * 0.04;
              // Bright emerald-white arrowhead lock-in glint
              const gR = Math.round(ts * (0.14 + fade * 0.1));
              ctx.fillStyle = '#4de3c1';
              ctx.fillRect(Math.round(tipX - gR), Math.round(tipY - pxUnit / 2), gR * 2, pxUnit);
              ctx.fillRect(Math.round(tipX - pxUnit / 2), Math.round(tipY - gR), pxUnit, gR * 2);
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(Math.round(tipX - pxUnit / 2), Math.round(tipY - pxUnit / 2), pxUnit, pxUnit);
              // 6 converging wind-focus pixel streaks pulling inward toward hero!
              for (let s = 0; s < 6; s++) {
                const ang = (s / 6) * Math.PI * 2 + 0.3;
                const d = ts * (0.82 - op * 0.52);
                const sx = Math.round(hcx + Math.cos(ang) * d);
                const sy = Math.round(hcy + Math.sin(ang) * d * 0.55);
                ctx.fillStyle = s % 2 === 0 ? '#4de3c1' : '#ffffff';
                ctx.fillRect(sx, sy, pxUnit, pxUnit);
                ctx.fillRect(Math.round(sx + Math.cos(ang) * pxUnit), Math.round(sy + Math.sin(ang) * pxUnit * 0.6), pxUnit, pxUnit);
              }
              drawPixelRing(ctx, hcx, py + ts * 0.9, ts * (0.68 - op * 0.24), '#4de3c1', pxUnit, 0.4, 1);
            } else if (
              actionVisual.overlay === 'mage_gather' ||
              actionVisual.overlay === 'mage_release' ||
              actionVisual.overlay === 'mage_channel'
            ) {
              const wepId = equippedLook?.weapon ?? '';
              const isFireCast =
                wepId.includes('ember') ||
                wepId.includes('flame') ||
                wepId.includes('cinder') ||
                wepId.includes('caldera') ||
                wepId.includes('solar') ||
                Boolean(activeCombatAction?.spellId?.startsWith('pyro_'));
              const isVoidCast = wepId.includes('lich') || wepId.includes('void');
              const castPrimary = isFireCast ? '#fb923c' : isVoidCast ? '#c084fc' : '#7dd3fc';
              const castAccent = isFireCast ? '#fde047' : isVoidCast ? '#f0abfc' : '#fef08a';

              if (actionVisual.overlay === 'mage_gather') {
                // Converging spell motes pulling sharply into the Wizard's gathered hands!
                ctx.globalAlpha = 0.9;
                const gatherX = hcx + normActDirX * ts * 0.16;
                const gatherY = hcy + normActDirY * ts * 0.16 - ts * 0.06;
                for (let k = 0; k < 4; k++) {
                  const ang = op * Math.PI * 5 + (k * Math.PI) / 2;
                  const dist = ts * Math.max(0.08, 0.56 - op * 0.95);
                  const mx = Math.round(gatherX + Math.cos(ang) * dist);
                  const my = Math.round(gatherY + Math.sin(ang) * dist * 0.6);
                  ctx.fillStyle = k % 2 === 0 ? castPrimary : castAccent;
                  ctx.fillRect(mx, my, pxUnit, pxUnit);
                }
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(Math.round(gatherX - pxUnit), Math.round(gatherY - pxUnit), pxUnit * 2, pxUnit * 2);
              } else if (actionVisual.overlay === 'mage_release') {
                // Crisp starburst flare popping straight off the aimed staff crystal / casting hand!
                const fade = Math.max(0, 1 - Math.max(0, (op - 0.25) / 0.75));
                ctx.globalAlpha = fade * 0.95;
                const fxX = Math.round(hcx + normActDirX * ts * 0.52);
                const fxY = Math.round(hcy + normActDirY * ts * 0.46 - ts * 0.08);
                const burstR = Math.round(ts * (0.14 + (1 - fade) * 0.16));
                ctx.fillStyle = castPrimary;
                ctx.fillRect(fxX - burstR, fxY - Math.floor(pxUnit / 2), burstR * 2, pxUnit);
                ctx.fillRect(fxX - Math.floor(pxUnit / 2), fxY - burstR, pxUnit, burstR * 2);
                ctx.fillStyle = castAccent;
                ctx.fillRect(fxX - Math.round(burstR * 0.55), fxY - Math.round(burstR * 0.55), pxUnit, pxUnit);
                ctx.fillRect(fxX + Math.round(burstR * 0.55) - pxUnit, fxY - Math.round(burstR * 0.55), pxUnit, pxUnit);
                ctx.fillRect(fxX - Math.round(burstR * 0.55), fxY + Math.round(burstR * 0.55) - pxUnit, pxUnit, pxUnit);
                ctx.fillRect(fxX + Math.round(burstR * 0.55) - pxUnit, fxY + Math.round(burstR * 0.55) - pxUnit, pxUnit, pxUnit);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(fxX - pxUnit, fxY - pxUnit, pxUnit * 2, pxUnit * 2);
              } else {
                // Orbiting arcane / volcanic pixel sigils around the levitating Mage!
                ctx.globalAlpha = 0.94;
                for (let k = 0; k < 4; k++) {
                  const ang = op * Math.PI * 4 + (k * Math.PI) / 2;
                  const ox = Math.round(hcx + Math.cos(ang) * ts * 0.56);
                  const oy = Math.round(hcy + Math.sin(ang) * ts * 0.24);
                  ctx.fillStyle = k % 2 === 0 ? castPrimary : castAccent;
                  ctx.fillRect(ox - pxUnit, oy - pxUnit, pxUnit * 2, pxUnit * 2);
                  ctx.fillStyle = '#ffffff';
                  ctx.fillRect(ox, oy, pxUnit, pxUnit);
                }
                drawPixelRing(ctx, hcx, py + ts * 0.9, ts * (0.42 + Math.sin(op * Math.PI) * 0.26), castPrimary, pxUnit, 0.4, 1);
              }
            } else if (actionVisual.overlay === 'aegis_glint') {
              // Knight Lv.10 Aegis Strike: crisp golden beam glint along shield rim (platinum for Cleaver, solar fire for Solar!)
              const isCleaver = actionVisual.mutatorId === 'kn_mut_wave_pierce';
              const isSolar = actionVisual.mutatorId === 'kn_mut_wave_nova';
              const colA = isSolar ? '#fb923c' : isCleaver ? '#e0f2fe' : '#facc15';
              const colB = isSolar ? '#fef08a' : '#ffffff';
              const gx = Math.round(hcx + normActDirX * ts * (0.34 + op * 0.24));
              const gy = Math.round(hcy + normActDirY * ts * 0.26);
              const gLen = Math.round(ts * (0.2 + Math.sin(op * Math.PI) * 0.14));
              ctx.globalAlpha = Math.max(0.15, (1 - op * 0.75) * 0.96);
              ctx.fillStyle = colA;
              ctx.fillRect(gx - gLen, gy - Math.floor(pxUnit / 2), gLen * 2, pxUnit);
              ctx.fillRect(gx - Math.floor(pxUnit / 2), gy - Math.round(gLen * 0.7), pxUnit, Math.round(gLen * 1.4));
              ctx.fillStyle = colB;
              ctx.fillRect(gx - pxUnit, gy - pxUnit, pxUnit * 2, pxUnit * 2);
              if (isSolar) {
                for (let k = 0; k < 4; k++) {
                  const sa = op * Math.PI * 5 + (k * Math.PI) / 2;
                  ctx.fillStyle = k % 2 === 0 ? '#fde047' : '#fb923c';
                  ctx.fillRect(Math.round(gx + Math.cos(sa) * ts * 0.24), Math.round(gy + Math.sin(sa) * ts * 0.24), pxUnit, pxUnit);
                }
              }
            } else if (actionVisual.overlay === 'mend_halo') {
              // Knight Lv.10 Sanctuary Mend: floating emerald pixel cross + 3 vertical rising healing ribbons (ZERO ground circle!)
              const isAegis = actionVisual.mutatorId === 'kn_mut_mend_aegis';
              const isBeacon = actionVisual.mutatorId === 'kn_mut_mend_beacon';
              ctx.globalAlpha = Math.sin(op * Math.PI) * 0.96;
              const crossY = Math.round(heroSpriteTopY + spriteDrawSize * 0.05 - op * ts * 0.25);
              ctx.fillStyle = isAegis ? '#facc15' : '#4ade80';
              ctx.fillRect(Math.round(hcx - pxUnit * 3), crossY - pxUnit, pxUnit * 6, pxUnit * 2);
              ctx.fillRect(Math.round(hcx - pxUnit), crossY - pxUnit * 3, pxUnit * 2, pxUnit * 6);
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(Math.round(hcx - pxUnit), crossY - pxUnit, pxUnit * 2, pxUnit * 2);
              for (const lane of [-1, 0, 1]) {
                const rx = Math.round(hcx + lane * ts * 0.34 + Math.sin(op * 8 + lane * 2) * pxUnit * 1.5);
                const ry = Math.round(py + ts * 0.85 - op * ts * (0.85 + Math.abs(lane) * 0.15));
                ctx.fillStyle = lane === 0 ? '#ffffff' : isAegis ? '#fde047' : '#7be08a';
                ctx.fillRect(rx, ry, pxUnit * 2, pxUnit * (isBeacon ? 5 : 4));
              }
            } else if (actionVisual.overlay === 'taunt_sparks') {
              // Knight Lv.14 Mystic Taunt: metallic clash sparks popping off the shield face on each clang!
              const isShock = actionVisual.mutatorId === 'kn_mut_taunt_shock';
              const beatP = op < 0.45 ? op / 0.45 : (op - 0.45) / 0.55;
              ctx.globalAlpha = Math.max(0.1, (1 - beatP) * 0.96);
              const sx0 = Math.round(hcx + (facingLeft ? -ts * 0.16 : ts * 0.16));
              const sy0 = Math.round(hcy + ts * 0.02);
              for (let k = 0; k < 6; k++) {
                const ang = (k / 6) * Math.PI * 2 + (op < 0.45 ? 0.2 : 0.7);
                const d = ts * (0.14 + beatP * (isShock ? 0.52 : 0.36));
                ctx.fillStyle = k % 2 === 0 ? (isShock ? '#ef4444' : '#fb923c') : '#fef08a';
                ctx.fillRect(Math.round(sx0 + Math.cos(ang) * d), Math.round(sy0 + Math.sin(ang) * d), pxUnit, pxUnit);
              }
            } else if (actionVisual.overlay === 'war_cry_banner') {
              // Knight Lv.20 War Cry: soaring War-Banner Standard planted behind hero + winged V-chevrons (ZERO circle!)
              const isValor = actionVisual.mutatorId === 'kn_mut_warcry_valor';
              const isRally = actionVisual.mutatorId === 'kn_mut_warcry_rally';
              ctx.globalAlpha = Math.sin(op * Math.PI) * 0.96;
              const colA = isValor ? '#ef4444' : isRally ? '#4ade80' : '#f97316';
              const colB = isRally ? '#38bdf8' : '#fde047';
              // Tall glowing golden banner pole planted beside hero!
              const poleX = Math.round(hcx + (facingLeft ? ts * 0.36 : -ts * 0.36));
              const poleTop = Math.round(heroSpriteTopY - ts * 0.38);
              const poleH = Math.round(ts * 1.45);
              ctx.fillStyle = '#fde047';
              ctx.fillRect(poleX, poleTop, pxUnit, poleH);
              // Fluttering pixel pennant flag!
              const flagDir = facingLeft ? 1 : -1;
              const wave = Math.round(Math.sin(op * 14) * pxUnit);
              ctx.fillStyle = colA;
              ctx.fillRect(poleX + (flagDir > 0 ? pxUnit : -pxUnit * 7), poleTop + pxUnit, pxUnit * 7, pxUnit * 4);
              ctx.fillStyle = colB;
              ctx.fillRect(poleX + (flagDir > 0 ? pxUnit * 2 : -pxUnit * 6), poleTop + pxUnit * 2 + wave, pxUnit * 4, pxUnit * 2);
              // Rising winged V-chevron crest overhead!
              const crestY = Math.round(heroSpriteTopY - ts * 0.14 - op * ts * 0.24);
              ctx.fillStyle = colA;
              ctx.fillRect(Math.round(hcx - pxUnit * 5), crestY + pxUnit, pxUnit * 3, pxUnit);
              ctx.fillRect(Math.round(hcx + pxUnit * 2), crestY + pxUnit, pxUnit * 3, pxUnit);
              ctx.fillStyle = colB;
              ctx.fillRect(Math.round(hcx - pxUnit * 3), crestY, pxUnit * 6, pxUnit);
              ctx.fillRect(Math.round(hcx - pxUnit), crestY - pxUnit, pxUnit * 2, pxUnit);
            } else if (actionVisual.overlay === 'smite_halo') {
              // Paladin Lv.30 Holy Smite: blazing overhead cathedral cross-crown & sky-calling shaft (NO circle!)
              const isPillar = actionVisual.mutatorId === 'pld_mut_smite_pillar';
              const isGrace = actionVisual.mutatorId === 'pld_mut_smite_grace';
              const haloY = Math.round(heroSpriteTopY + spriteDrawSize * 0.02);
              const rayW = Math.round(ts * (isPillar ? 0.44 : 0.24));
              ctx.globalAlpha = Math.max(0.12, (1 - op * 0.65) * 0.45);
              ctx.fillStyle = isGrace ? '#bbf7d0' : '#fef08a';
              ctx.fillRect(Math.round(hcx - rayW / 2), Math.round(hcy - ts * 2.4), rayW, Math.round(ts * 2.9));
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(Math.round(hcx - pxUnit), Math.round(hcy - ts * 2.4), pxUnit * 2, Math.round(ts * 2.9));
              // Sharp diamond cross-star hovering over Paladin's helm
              ctx.globalAlpha = Math.max(0.2, Math.sin(op * Math.PI) * 0.98);
              const arm = pxUnit * (isPillar ? 5 : 4);
              ctx.fillStyle = '#fde047';
              ctx.fillRect(hcx - arm, haloY, arm * 2 + pxUnit, pxUnit);
              ctx.fillRect(hcx, haloY - arm, pxUnit, arm * 2 + pxUnit);
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(hcx - pxUnit, haloY - pxUnit, pxUnit * 3, pxUnit * 3);
            } else if (actionVisual.overlay === 'sanctuary_wings') {
              // Paladin Lv.30 Divine Sanctuary: crisp 8-sided golden octagon flash + rising seraph feathers (NO circle!)
              const isWrath = actionVisual.mutatorId === 'pld_mut_aegis_wrath';
              ctx.globalAlpha = Math.max(0.2, Math.sin(op * Math.PI) * 0.96);
              const octR = ts * (0.52 + op * 0.54);
              ctx.strokeStyle = isWrath ? '#fb923c' : '#fef08a';
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              for (let s = 0; s < 8; s++) {
                const a = (s * Math.PI) / 4 + Math.PI / 8;
                const ox = hcx + Math.cos(a) * octR;
                const oy = py + ts * 0.9 + Math.sin(a) * octR * 0.45;
                if (s === 0) ctx.moveTo(ox, oy);
                else ctx.lineTo(ox, oy);
              }
              ctx.closePath();
              ctx.stroke();
              for (let f = 0; f < 6; f++) {
                const ang = op * Math.PI * 2 + (f * Math.PI * 2) / 6;
                const fx0 = Math.round(hcx + Math.cos(ang) * ts * 0.72);
                const fy0 = Math.round(hcy - ts * 0.1 - op * ts * 0.5 + Math.sin(ang) * ts * 0.22);
                ctx.fillStyle = f % 2 === 0 ? '#ffffff' : isWrath ? '#fb923c' : '#facc15';
                ctx.fillRect(fx0, fy0, pxUnit * 2, pxUnit);
              }
            } else if (actionVisual.overlay === 'purify_sun') {
              // Paladin Lv.34 Purify: sharp 8-pointed crystal prism diamond starburst overhead (ZERO circle!)
              const isRadiance = actionVisual.mutatorId === 'pld_mut_purify_radiance';
              const isRebuke = actionVisual.mutatorId === 'pld_mut_purify_rebuke';
              ctx.globalAlpha = Math.max(0.18, Math.sin(op * Math.PI) * 0.98);
              const sunY = Math.round(heroSpriteTopY + spriteDrawSize * 0.04);
              const rayR = Math.round(ts * (0.45 + op * (isRebuke ? 0.52 : 0.32)));
              ctx.strokeStyle = isRadiance ? '#7dd3fc' : isRebuke ? '#facc15' : '#ffffff';
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              for (let r = 0; r < 16; r++) {
                const ang = (r / 16) * Math.PI * 2 + op * 0.5;
                const rr = r % 2 === 0 ? rayR : rayR * 0.36;
                const rx = hcx + Math.cos(ang) * rr;
                const ry = sunY + Math.sin(ang) * rr * 0.65;
                if (r === 0) ctx.moveTo(rx, ry);
                else ctx.lineTo(rx, ry);
              }
              ctx.closePath();
              ctx.stroke();
            } else if (actionVisual.overlay === 'frenzy_rage') {
              // Berserker Lv.30 Frenzy: jagged volcanic flame spikes & blood lightning erupting vertically (ZERO circle!)
              const isFury = actionVisual.mutatorId === 'bsk_mut_bloodlust_fury';
              const isSurge = actionVisual.mutatorId === 'bsk_mut_bloodlust_siphon';
              ctx.globalAlpha = Math.max(0.2, Math.sin(op * Math.PI) * 0.98);
              for (let k = 0; k < 6; k++) {
                const offX = (k - 2.5) * ts * 0.24;
                const spikeH = Math.round(ts * (0.35 + ((k % 3) * 0.22) + op * 0.45));
                const bx = Math.round(hcx + offX);
                const by = Math.round(py + ts * 0.92);
                ctx.fillStyle = isFury && k % 2 === 0 ? '#fde047' : isSurge ? '#e11d74' : '#dc2626';
                ctx.fillRect(bx - pxUnit, by - spikeH, pxUnit * 2, spikeH);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(bx, by - spikeH, pxUnit, Math.round(spikeH * 0.45));
              }
            } else if (actionVisual.overlay === 'whirl_cyclone') {
              // Berserker Lv.30 Whirlwind: roaring jagged crimson/magma sawblade cyclone streaks around hero!
              const isVortex = actionVisual.mutatorId === 'bsk_mut_whirl_vortex';
              const isReaver = actionVisual.mutatorId === 'bsk_mut_whirl_reave';
              const colPrimary = isReaver ? '#e11d74' : isVortex ? '#7f1d1d' : '#ef4444';
              const colEdge = isReaver ? '#f9a8d4' : '#fb923c';
              ctx.globalAlpha = 0.92;
              const spinAng = op * Math.PI * 6;
              drawPixelSlashArc(ctx, hcx, hcy, ts * (isVortex ? 0.96 : 0.78), pxUnit * 3, spinAng, spinAng + Math.PI * 1.15, colPrimary, colEdge, pxUnit, '#1c1012');
              drawPixelSlashArc(ctx, hcx, hcy, ts * (isVortex ? 0.74 : 0.58), pxUnit * 2, spinAng + Math.PI, spinAng + Math.PI * 2.1, '#fb923c', '#ffffff', pxUnit);
            } else if (actionVisual.overlay === 'rend_slag') {
              // Berserker Lv.34 Crimson Rend: dripping crimson-obsidian blood-slag sparks tearing off the weapon!
              const isArtery = actionVisual.mutatorId === 'bsk_mut_rend_artery';
              const isReave = actionVisual.mutatorId === 'bsk_mut_rend_siphon';
              ctx.globalAlpha = Math.max(0.2, (1 - op * 0.7) * 0.96);
              const tipX = Math.round(hcx + normActDirX * ts * (op < 0.35 ? -0.35 : 0.58));
              const tipY = Math.round(hcy + normActDirY * ts * (op < 0.35 ? -0.35 : 0.38));
              for (let k = 0; k < 5; k++) {
                const spread = (k - 2) * 0.36;
                const ang = Math.atan2(normActDirY, normActDirX) + spread;
                const d = ts * (0.14 + op * 0.38);
                ctx.fillStyle = k === 2 ? '#ffffff' : isReave ? '#e11d74' : isArtery ? '#ff2442' : '#dc2626';
                ctx.fillRect(Math.round(tipX + Math.cos(ang) * d), Math.round(tipY + Math.sin(ang) * d), pxUnit * 2, pxUnit * 2);
              }
            }
            ctx.restore();
          }

          // Knight Shield Block: angled 3-panel DIRECTIONAL tower-shield wall braced strictly in front of facing direction (NO bubble!)
          if (isBlocking) {
            const blockMutator =
              activeCombatAction?.spellId === 'knight_shield_block'
                ? activeCombatAction.mutatorId
                : isSelf && this.self
                  ? (this.self.skillRanks?.kn_mut_block_riposte ? 'kn_mut_block_riposte' : this.self.skillRanks?.kn_mut_block_ward ? 'kn_mut_block_ward' : undefined)
                  : undefined;
            const isRiposte = blockMutator === 'kn_mut_block_riposte';
            const isWard = blockMutator === 'kn_mut_block_ward';
            const pulse = 0.78 + 0.22 * Math.sin(now / 75);
            const bcx = px + ts / 2;
            const bcy = heroCenterY;
            const faceAng = Math.atan2(normActDirY, normActDirX);
            const wallDist = ts * 0.54;
            const halfSpan = ts * 0.56;
            const wingBack = ts * 0.22;
            const rimCol = isWard ? `rgba(110, 231, 183, ${pulse})` : isRiposte ? `rgba(250, 204, 21, ${pulse})` : `rgba(118, 200, 255, ${pulse})`;
            const fillCol = isWard ? 'rgba(52, 211, 153, 0.28)' : isRiposte ? 'rgba(250, 204, 21, 0.25)' : 'rgba(96, 165, 250, 0.28)';

            ctx.save();
            ctx.translate(bcx, bcy);
            ctx.rotate(faceAng);

            // Angled 3-panel fortress tower-shield barrier wall in front (+X in rotated frame)
            ctx.beginPath();
            ctx.moveTo(wallDist - wingBack, -halfSpan);
            ctx.lineTo(wallDist + 5, -halfSpan * 0.52);
            ctx.lineTo(wallDist + 5, halfSpan * 0.52);
            ctx.lineTo(wallDist - wingBack, halfSpan);
            ctx.lineTo(wallDist - wingBack - 6, halfSpan - 3);
            ctx.lineTo(wallDist - 4, halfSpan * 0.48);
            ctx.lineTo(wallDist - 4, -halfSpan * 0.48);
            ctx.lineTo(wallDist - wingBack - 6, -halfSpan + 3);
            ctx.closePath();
            ctx.fillStyle = fillCol;
            ctx.fill();
            ctx.strokeStyle = rimCol;
            ctx.lineWidth = 2.8;
            ctx.stroke();

            // Crisp bright gold-white leading edge trim along front armor plate
            ctx.strokeStyle = `rgba(254, 249, 195, ${pulse})`;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(wallDist - wingBack + 1, -halfSpan * 0.92);
            ctx.lineTo(wallDist + 6, -halfSpan * 0.5);
            ctx.lineTo(wallDist + 6, halfSpan * 0.5);
            ctx.lineTo(wallDist - wingBack + 1, halfSpan * 0.92);
            ctx.stroke();

            // Riposte mutator: 3 razor forward-pointing golden counter-spikes jutting off the shield wall!
            if (isRiposte) {
              ctx.fillStyle = '#fde047';
              for (const sy of [-halfSpan * 0.44, 0, halfSpan * 0.44]) {
                ctx.beginPath();
                ctx.moveTo(wallDist + 6, sy - 4);
                ctx.lineTo(wallDist + 16, sy);
                ctx.lineTo(wallDist + 6, sy + 4);
                ctx.closePath();
                ctx.fill();
              }
            } else if (isWard) {
              // Ward mutator: glowing emerald cross-crest embossed on the front shield wall!
              ctx.fillStyle = '#86efac';
              ctx.fillRect(Math.round(wallDist - 1), -6, 4, 12);
              ctx.fillRect(Math.round(wallDist - 4), -2, 10, 4);
            }
            ctx.restore();
          }

          // Dodge Roll / Arcane Blink i-frame glow ring
          if (isInvuln) {
            ctx.save();
            ctx.strokeStyle = isWizard ? 'rgba(128, 229, 255, 0.85)' : 'rgba(110, 231, 183, 0.85)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(px + ts / 2, heroCenterY, ts * 0.56, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // Live 7-Stage Pixel-Locked Fishing Choreography (hero-held tools in front; water visuals behind hero when casting upward!)
          if (fishWaterTarget) {
            drawPlayerFishingPass(
              {
                ctx,
                ts,
                px,
                py,
                spriteDrawSize,
                heroSpriteTopY,
                facingLeft,
                pose,
                now,
                fv: activeFishingVis,
                rodId: activeFishingVis?.toolTemplateId ?? p.skillToolTemplateId ?? equippedLook?.weapon ?? '',
                pondX: fishWaterTarget.pondX,
                pondY: fishWaterTarget.pondY,
                behindHero: fishWaterTarget.behindHero
              },
              fishWaterTarget.behindHero ? 'front' : 'all'
            );
          }

          // Live 16-bit Pixel Skilling VFX anchored to hero hands & target station (Cooking, Smithing, Herblore, Runecrafting)!
          if (
            activeNonFishSkill &&
            isSkillingPose(pose) &&
            typeof p.skillTargetX === 'number' &&
            typeof p.skillTargetY === 'number'
          ) {
            const targetCx = (p.skillTargetX + 0.5) * ts;
            const targetCy = (p.skillTargetY + 0.5) * ts;
            const skSpriteX = Math.round(heroBaseX - (spriteDrawSize - ts) / 2);
            const skAnchor = getSkillingHandAnchor(pose);
            const mapSkPt = (bx: number, by: number): { x: number; y: number } => ({
              x: skSpriteX + ((facingLeft ? 48 - bx : bx) / 48) * spriteDrawSize,
              y: heroSpriteTopY + (by / 48) * spriteDrawSize
            });
            const handPt = mapSkPt(skAnchor.mainHx, skAnchor.mainHy);
            const offHandPt = mapSkPt(skAnchor.offHx, skAnchor.offHy);
            const pxSz = Math.max(2, Math.round(spriteDrawSize / 32));

            ctx.save();
            const drawCallout = (text: string, x: number, y: number, color: string, alpha: number) => {
              if (alpha <= 0.05) return;
              const nameplateClearY = Math.min(heroSpriteTopY - 26, heroBaseY - ts * 0.45 - 22);
              const safeY = Math.min(y, nameplateClearY);
              ctx.save();
              ctx.globalAlpha = Math.min(0.88, alpha);
              ctx.font = '800 9px "JetBrains Mono", monospace';
              ctx.textAlign = 'center';
              ctx.lineWidth = 2.5;
              ctx.strokeStyle = '#1c140f';
              ctx.strokeText(text, x, safeY);
              ctx.fillStyle = color;
              ctx.fillText(text, x, safeY);
              ctx.restore();
            };
            if (activeNonFishSkill === 'cooking' && cookSpec && !isChefWalking) {
              const dirSign = facingLeft ? -1 : 1;
              const [fOut, fMid, fIn, fCore] = cookSpec.flameColors;
              const ingCols = cookSpec.ingredientColors;

              if (cookSpec.stage === 'prep_setup') {
                // Fresh catch & herbs laid neatly on the oak butcher board with a clean sparkle gleam!
                const sp = cookSpec.stageProgress;
                const setX = offHandPt.x + dirSign * 5;
                const setY = offHandPt.y - 2;
                for (let g = 0; g < 3; g++) {
                  const gp = (now / 480 + g * 0.33) % 1;
                  ctx.globalAlpha = Math.sin(gp * Math.PI) * 0.9;
                  ctx.fillStyle = ingCols[g % ingCols.length];
                  ctx.fillRect(Math.round(setX + (g - 1) * 5), Math.round(setY - gp * 10), pxSz, pxSz);
                }
                drawCallout(cookSpec.beatCallout, setX, setY - 12 - sp * 5, cookSpec.accentColor, Math.sin(sp * Math.PI) * 1.15);
              } else if (cookSpec.stage === 'load_logs') {
                // Tossing split firewood logs cleanly into the glowing brick hearth right in front of hero + bright kindling spark burst!
                const isToss = cookSpec.pose === 'skill_cook_logs_b';
                const beatP = (now % 260) / 260;
                const tossX = handPt.x + dirSign * 4;
                const tossY = handPt.y - 1;
                if (isToss) {
                  // Tumbling split oak/birch wood log arcing straight into brick firebox mouth!
                  const lx = Math.round(tossX + dirSign * beatP * 8);
                  const ly = Math.round(tossY - Math.sin(beatP * Math.PI) * 6 - 1);
                  ctx.globalAlpha = Math.max(0.25, 1 - beatP * 0.75);
                  ctx.fillStyle = '#5c361a';
                  ctx.fillRect(lx - 4, ly - 2, 9, 4);
                  ctx.fillStyle = '#a46a35';
                  ctx.fillRect(lx - 3, ly - 2, 6, 2);
                  ctx.fillStyle = '#e8c493';
                  ctx.fillRect(lx + 3, ly - 1, 2, 2);
                }
                for (let s = 0; s < 5; s++) {
                  const sp2 = (now / 380 + s * 0.2) % 1;
                  const sx = tossX + dirSign * (3 + sp2 * 10) + Math.sin(sp2 * 7 + s) * 3;
                  const sy = tossY - sp2 * ts * 0.38;
                  ctx.globalAlpha = (1 - sp2) * 0.95;
                  ctx.fillStyle = s % 2 === 0 ? fIn : fMid;
                  ctx.fillRect(Math.round(sx), Math.round(sy), pxSz, pxSz);
                }
              } else if (cookSpec.stage === 'prep_chop') {
                // Crisp steel cleaver flash + dish-matched diced bits arcing off the butcher board!
                const isStrike = cookSpec.pose === 'skill_cook_chop_down';
                const beatP = (now % 170) / 170;
                const chopX = handPt.x + dirSign * 6;
                const chopY = handPt.y + (isStrike ? 4 : -2);
                if (isStrike) {
                  ctx.fillStyle = '#ffffff';
                  ctx.globalAlpha = Math.max(0.25, 1 - beatP * 0.9);
                  ctx.fillRect(Math.round(chopX - 2), Math.round(chopY - 12), 2, 14);
                  ctx.fillStyle = cookSpec.accentColor;
                  ctx.fillRect(Math.round(chopX), Math.round(chopY - 9), 2, 9);
                }
                for (let b = 0; b < 5; b++) {
                  const ang = -Math.PI * 0.85 + (b / 4) * Math.PI * 0.7;
                  const dist = 3 + beatP * (isStrike ? 18 : 11);
                  const bx = chopX + Math.cos(ang) * dist;
                  const by = chopY - 2 + Math.sin(ang) * dist + beatP * beatP * 10;
                  ctx.globalAlpha = Math.max(0, 1 - beatP * 0.85);
                  ctx.fillStyle = ingCols[b % ingCols.length];
                  ctx.fillRect(Math.round(bx), Math.round(by), pxSz, pxSz);
                }
              } else if (cookSpec.stage === 'prep_slice') {
                // Whirlwind precision sashimi / fillet carving knife crescent arcs & thin shimmering fillet ribbons!
                const isGlide = cookSpec.pose === 'skill_cook_slice_b';
                const beatP = (now % 165) / 165;
                const sliceX = handPt.x + dirSign * 7;
                const sliceY = handPt.y;
                if (isGlide) {
                  ctx.strokeStyle = cookSpec.accentColor;
                  ctx.lineWidth = 2.2;
                  ctx.globalAlpha = Math.max(0.2, 1 - beatP * 0.75);
                  ctx.beginPath();
                  ctx.arc(sliceX - dirSign * 4, sliceY + 2, ts * 0.34, facingLeft ? Math.PI * 0.85 : -Math.PI * 0.45, facingLeft ? Math.PI * 1.45 : Math.PI * 0.15);
                  ctx.stroke();
                  ctx.strokeStyle = '#ffffff';
                  ctx.lineWidth = 1.2;
                  ctx.beginPath();
                  ctx.arc(sliceX - dirSign * 4, sliceY + 2, ts * 0.31, facingLeft ? Math.PI * 0.92 : -Math.PI * 0.38, facingLeft ? Math.PI * 1.38 : Math.PI * 0.08);
                  ctx.stroke();
                }
                for (let s = 0; s < 4; s++) {
                  const ph = (now / 420 + s * 0.25) % 1;
                  const sx = sliceX + dirSign * (4 + ph * 14);
                  const sy = sliceY - 3 - Math.sin(ph * Math.PI) * 11 + s * 2;
                  ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.95;
                  ctx.fillStyle = ingCols[s % ingCols.length];
                  ctx.fillRect(Math.round(sx), Math.round(sy), pxSz + 1, Math.max(2, pxSz - 1));
                }
                drawCallout(cookSpec.beatCallout, sliceX, sliceY - 14 - cookSpec.stageProgress * 7, cookSpec.accentColor, Math.sin(cookSpec.stageProgress * Math.PI) * 1.2);
              } else if (cookSpec.stage === 'hearth_smoke') {
                // Leather hearth bellows air-jet gust & swirling fragrant smoker rings straight into brick firebox!
                const nozX = handPt.x + dirSign * 7;
                const nozY = handPt.y + 1;
                const pump = cookSpec.pose === 'skill_cook_bellows_b';
                for (let g = 0; g < 6; g++) {
                  const gp = (now / 480 + g / 6) % 1;
                  const gx = nozX + dirSign * (2 + gp * ts * 0.42);
                  const gy = nozY - gp * ts * 0.3 + Math.sin(gp * 6 + g) * 3;
                  const gsz = Math.round(pxSz * (1 + gp * 1.25));
                  ctx.globalAlpha = Math.sin(gp * Math.PI) * (pump ? 0.92 : 0.68);
                  ctx.fillStyle = g % 3 === 0 ? cookSpec.steamColor : g % 3 === 1 ? fMid : fCore;
                  ctx.fillRect(Math.round(gx), Math.round(gy), gsz, gsz);
                }
              } else if (cookSpec.stage === 'oven_fire') {
                // Blazing dish-tinted hearth sparks & ember draft blasting right at brick oven mouth & baker's peel!
                const peelTipX = handPt.x + dirSign * 8;
                const peelTipY = handPt.y - 2;
                const sp = cookSpec.stageProgress;
                for (let k = 0; k < 6; k++) {
                  const ep = (now / 360 + k * 0.17) % 1;
                  const ex = peelTipX + dirSign * (ep * 8) + Math.sin(ep * 8 + k) * 4;
                  const ey = peelTipY - ep * ts * 0.56;
                  ctx.globalAlpha = Math.max(0, (1 - ep) * 0.95);
                  ctx.fillStyle = k % 3 === 0 ? fCore : k % 2 === 0 ? fIn : fMid;
                  ctx.fillRect(Math.round(ex), Math.round(ey), k % 2 === 0 ? pxSz + 1 : pxSz, pxSz);
                }
                ctx.globalAlpha = 0.24 + 0.14 * Math.sin(sp * Math.PI * 4);
                ctx.fillStyle = fMid;
                ctx.beginPath();
                ctx.arc(peelTipX, peelTipY, ts * 0.32, 0, Math.PI * 2);
                ctx.fill();
              } else if (cookSpec.stage === 'skillet_baste') {
                // Melted herb-butter / golden honey-glaze droplet arcs pouring from brass spoon into copper skillet!
                const panX = offHandPt.x + dirSign * 9;
                const panY = offHandPt.y - 2;
                const spoonX = handPt.x + dirSign * 6;
                const spoonY = handPt.y;
                const isPour = cookSpec.pose === 'skill_cook_baste_b';
                for (let d = 0; d < 5; d++) {
                  const dp = (now / 420 + d * 0.2) % 1;
                  const dx = spoonX + (panX - spoonX) * dp + Math.sin(d * 2.3) * 2;
                  const dy = spoonY + (panY - spoonY) * (dp * dp);
                  ctx.globalAlpha = isPour ? 0.95 - dp * 0.35 : 0.5;
                  ctx.fillStyle = d % 2 === 0 ? ingCols[2] : ingCols[3];
                  ctx.fillRect(Math.round(dx), Math.round(dy), pxSz, pxSz);
                }
                // Rising butter sizzle pops & warm steam off copper skillet
                for (let s = 0; s < 4; s++) {
                  const ph = (now / 650 + s * 0.25) % 1;
                  const sx = panX + Math.sin(ph * 7 + s * 2) * 6;
                  const sy = panY - 3 - ph * ts * 0.45;
                  ctx.globalAlpha = (1 - ph) * 0.85;
                  ctx.fillStyle = s % 2 === 0 ? cookSpec.steamColor : ingCols[0];
                  ctx.fillRect(Math.round(sx), Math.round(sy), pxSz, pxSz);
                }
                drawCallout(cookSpec.beatCallout, panX, panY - 16 - cookSpec.stageProgress * 7, cookSpec.accentColor, Math.sin(cookSpec.stageProgress * Math.PI) * 1.2);
              } else if (cookSpec.stage === 'spice_dust') {
                // High-altitude chef's spice / saffron / lunar-zest waterfall twinkling down from lifted hand!
                const srcX = handPt.x + dirSign * 3;
                const srcY = handPt.y + 1;
                for (let pIdx = 0; pIdx < 9; pIdx++) {
                  const pp = (now / 520 + pIdx / 9) % 1;
                  const spread = (pIdx - 4) * 2.2;
                  const sx = srcX + spread * (0.4 + pp * 0.9) + Math.sin(pp * 8 + pIdx) * 2;
                  const sy = srcY + pp * ts * 0.62;
                  ctx.globalAlpha = Math.sin(pp * Math.PI) * 0.95;
                  ctx.fillStyle = ingCols[pIdx % ingCols.length];
                  ctx.fillRect(Math.round(sx), Math.round(sy), pxSz, pxSz);
                }
                drawCallout(cookSpec.beatCallout, srcX, srcY - 10 - cookSpec.stageProgress * 7, cookSpec.accentColor, Math.sin(cookSpec.stageProgress * Math.PI) * 1.25);
              } else if (cookSpec.stage === 'cauldron_stir') {
                // Simmering copper cauldron bubbling broth spheres + swirling circular aroma steam ribbons!
                const potX = offHandPt.x + dirSign * 10;
                const potY = offHandPt.y - 3;
                for (let b = 0; b < 6; b++) {
                  const bp = (now / 680 + b / 6) % 1;
                  const swirlX = Math.cos(bp * Math.PI * 2 + b * 1.3) * 7;
                  const bx = potX + swirlX;
                  const by = potY - bp * ts * 0.6;
                  const rad = Math.max(2, Math.round(2 + Math.sin(bp * Math.PI) * 2.5));
                  ctx.globalAlpha = Math.sin(bp * Math.PI) * 0.92;
                  ctx.fillStyle = ingCols[b % ingCols.length];
                  ctx.beginPath();
                  ctx.arc(bx, by, rad, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.fillStyle = '#ffffff';
                  ctx.fillRect(Math.round(bx - 1), Math.round(by - 1), 1, 1);
                }
                for (let s = 0; s < 4; s++) {
                  const ph = (now / 900 + s * 0.25) % 1;
                  const sx = potX + Math.sin(ph * 6 + s * 2) * 8;
                  const sy = potY - 6 - ph * ts * 0.55;
                  ctx.globalAlpha = (1 - ph) * 0.78;
                  ctx.fillStyle = cookSpec.steamColor;
                  ctx.fillRect(Math.round(sx), Math.round(sy), pxSz + 1, pxSz);
                }
                drawCallout(cookSpec.beatCallout, potX, potY - 18 - cookSpec.stageProgress * 8, cookSpec.accentColor, Math.sin(cookSpec.stageProgress * Math.PI) * 1.25);
              } else if (cookSpec.stage === 'flambe_sear') {
                // Dish-colored Flambé Flame Plume (Classic Orange / Lunar Cyan-Violet Torch / Saffron Wok / Volcanic Magma Geyser!)
                const panX = handPt.x + dirSign * 10;
                const panY = handPt.y - 5;
                const isTossUp = cookSpec.pose === 'skill_cook_b';
                const isMagma = cookSpec.styleId === 'volcanic_cinderfish' || cookSpec.styleId === 'wok_spice_koi';
                const plumeH = isTossUp ? ts * (isMagma ? 0.66 : 0.52) : ts * (isMagma ? 0.34 : 0.26);
                const sway = Math.round(Math.sin(now / 55) * 3);

                ctx.globalAlpha = isTossUp ? 0.96 : 0.74;
                ctx.fillStyle = fOut;
                ctx.fillRect(Math.round(panX - 6), Math.round(panY - plumeH * 0.65), 12, Math.round(plumeH * 0.7));
                ctx.fillStyle = fMid;
                ctx.fillRect(Math.round(panX - 4 + sway * 0.5), Math.round(panY - plumeH * 0.88), 9, Math.round(plumeH * 0.8));
                ctx.fillStyle = fIn;
                ctx.fillRect(Math.round(panX - 2 + sway), Math.round(panY - plumeH), 5, Math.round(plumeH * 0.68));
                if (isTossUp) {
                  ctx.fillStyle = fCore;
                  ctx.fillRect(Math.round(panX - 1 + sway), Math.round(panY - plumeH * 0.55), 3, 4);
                }

                // Dish-matched spice motes & curling aromatic steam rising high!
                for (let s = 0; s < 5; s++) {
                  const ph = (now / 760 + s * 0.2) % 1;
                  const sx = panX + Math.sin(ph * 6.5 + s * 2.1) * 7;
                  const sy = panY - plumeH * 0.5 - ph * ts * 0.62;
                  ctx.globalAlpha = (1 - ph) * 0.88;
                  ctx.fillStyle = s % 2 === 0 ? ingCols[s % ingCols.length] : cookSpec.steamColor;
                  ctx.fillRect(Math.round(sx), Math.round(sy), pxSz, pxSz);
                }
                if (isTossUp) {
                  drawCallout(cookSpec.beatCallout, panX, panY - plumeH - 6, cookSpec.accentColor, 0.92);
                }
              } else {
                // Grand Platter Reveal — displays the ACTUAL cooked dish pixel sprite steaming on the hoisted platter!
                const plateX = (handPt.x + offHandPt.x) * 0.5 + dirSign * 4;
                const plateY = Math.min(handPt.y, offHandPt.y) - 6;
                const sp = cookSpec.stageProgress;
                const liftBob = Math.sin(sp * Math.PI) * 3;

                // Draw the real item sprite of the exact dish right on the hoisted wooden platter!
                if (cookSpec.dishId) {
                  const dishCanvas = getItemSpriteCanvas(cookSpec.dishId);
                  const dishSz = Math.round(ts * 0.52);
                  ctx.save();
                  ctx.imageSmoothingEnabled = false;
                  ctx.globalAlpha = 1;
                  ctx.drawImage(
                    dishCanvas,
                    Math.round(plateX - dishSz / 2),
                    Math.round(plateY - dishSz * 0.72 - liftBob),
                    dishSz,
                    dishSz
                  );
                  ctx.restore();
                }

                for (let st = 0; st < 4; st++) {
                  const ang = now / 280 + (st * Math.PI) / 2;
                  const rad = ts * (0.3 + Math.sin(sp * Math.PI) * 0.14);
                  const sx = Math.round(plateX + Math.cos(ang) * rad);
                  const sy = Math.round(plateY - 6 - liftBob + Math.sin(ang) * rad * 0.55);
                  ctx.globalAlpha = 0.72 + 0.28 * Math.sin(now / 90 + st * 1.7);
                  ctx.fillStyle = st % 2 === 0 ? cookSpec.accentColor : '#ffffff';
                  ctx.fillRect(sx - 3, sy, 7, 1);
                  ctx.fillRect(sx, sy - 3, 1, 7);
                }
                for (let sm = 0; sm < 3; sm++) {
                  const ph = (now / 720 + sm * 0.33) % 1;
                  const sx = plateX + Math.sin(ph * 6 + sm * 2) * 5;
                  const sy = plateY - 8 - liftBob - ph * ts * 0.45;
                  ctx.globalAlpha = (1 - ph) * 0.78;
                  ctx.fillStyle = cookSpec.steamColor;
                  ctx.fillRect(Math.round(sx), Math.round(sy), pxSz, pxSz);
                }
                drawCallout(
                  cookSpec.beatCallout,
                  plateX,
                  Math.round(plateY - 18 - liftBob - sp * 9),
                  cookSpec.accentColor,
                  Math.sin(sp * Math.PI) * 1.4
                );
              }
            } else if (activeNonFishSkill === 'cooking' && !cookSpec) {
              // Fallback sizzling aroma steam
              for (let s = 0; s < 4; s++) {
                const ph = (now / 900 + s * 0.25) % 1;
                const sx = (handPt.x + targetCx) * 0.5 + Math.sin(ph * 6 + s * 2) * 5;
                const sy = Math.min(handPt.y, targetCy) - 4 - ph * ts * 0.48;
                ctx.globalAlpha = (1 - ph) * 0.85;
                ctx.fillStyle = s % 2 === 0 ? '#fef08a' : '#f5f5f4';
                ctx.fillRect(Math.round(sx), Math.round(sy), pxSz, pxSz);
              }
            } else if (activeNonFishSkill === 'smithing' && smithSpec && !isSmithWalking) {
              const dirSign = facingLeft ? -1 : 1;
              const [mOut, mMid, mIn, mCore] = smithSpec.moltenColors;
              const sp = smithSpec.stageProgress;
              const smithNodeId = isSelf ? (this.self?.skillNodeId ?? p.skillNodeId) : p.skillNodeId;
              const smithTheme = resolveForgeStationTheme(
                this.map?.id ?? '',
                smithNodeId ?? '',
                smithSpec.isIndoorFoundry,
                smithSpec.stationRole === 'smelter'
              );
              const smithAnchors = getForgeStationAnchors(smithTheme);
              const stationGroundY = (p.skillTargetY + 0.96) * ts;
              const anchorPt = (pt: { x: number; yAbove: number; groundDy?: number }) => ({
                x: targetCx + pt.x * ts,
                y: stationGroundY + (pt.groundDy ?? 0) * ts - pt.yAbove * ts
              });
              const furnacePt = anchorPt(smithAnchors.furnace);
              const moldPt = anchorPt(smithAnchors.mold);
              const anvilPt = anchorPt(smithAnchors.anvil);
              const armorPt = anchorPt(smithAnchors.armorBench);
              const grindPt = anchorPt(smithAnchors.grindstone);
              const quenchPt = anchorPt(smithAnchors.quench);

              if (smithSpec.stage === 'smelt_load') {
                // Tumbling raw ore chunks & anthracite coal arcing from shovel directly into the furnace firebox!
                const isTip = smithSpec.pose === 'skill_smith_load_b';
                const bp = (now % 320) / 320;
                const srcX = handPt.x + dirSign * 6;
                const srcY = handPt.y;
                for (let k = 0; k < 5; k++) {
                  const arcT = (bp + k * 0.2) % 1;
                  const ox = srcX + (furnacePt.x - srcX) * arcT + (k - 2) * 1.5;
                  const oy = srcY + (furnacePt.y - srcY) * arcT - Math.sin(arcT * Math.PI) * 8;
                  ctx.globalAlpha = Math.max(0.15, 1 - arcT * 0.65);
                  ctx.fillStyle = k % 2 === 0 ? '#1c1917' : k === 1 ? smithSpec.sheenColor : mMid;
                  ctx.fillRect(Math.round(ox), Math.round(oy), pxSz, pxSz);
                }
                if (isTip) {
                  drawCallout(smithSpec.beatCallout, furnacePt.x, furnacePt.y - 22 - bp * 5, smithSpec.accentColor, 0.95);
                }
              } else if (smithSpec.stage === 'smelt_bellows' || smithSpec.stage === 'forge_heat') {
                // Forced-air bellows wind streaks shooting directly from bellows nozzle into the furnace firebox!
                const isBlast = smithSpec.pose === 'skill_smith_bellows_b';
                const bp = (now % 280) / 280;
                const nozX = handPt.x + dirSign * 6;
                const nozY = handPt.y + 1;
                for (let w = 0; w < 6; w++) {
                  const wp = (bp + w * 0.16) % 1;
                  const wx = nozX + (furnacePt.x - nozX) * wp;
                  const wy = nozY + (furnacePt.y - nozY) * wp + (w - 2.5) * 2.2 - wp * 6;
                  ctx.globalAlpha = (1 - wp) * (isBlast ? 0.95 : 0.65);
                  ctx.fillStyle = w % 3 === 0 ? mCore : w % 3 === 1 ? mIn : mMid;
                  ctx.fillRect(Math.round(wx), Math.round(wy), pxSz + 1, pxSz);
                }
                if (isBlast) {
                  drawCallout(smithSpec.beatCallout, furnacePt.x, furnacePt.y - 24 - bp * 6, smithSpec.accentColor, 0.96);
                }
              } else if (smithSpec.stage === 'smelt_pour') {
                // Liquid molten metal ribbon streaming directly from the tilted crucible spout INTO the cast-iron ingot mold cavities!
                const spoutPt = mapSkPt(skAnchor.mainHx + 7.5, skAnchor.mainHy - 0.5);
                const topX = spoutPt.x;
                const topY = spoutPt.y;
                const dstX = moldPt.x;
                const dstY = moldPt.y + 1;
                const segs = 8;
                ctx.globalAlpha = 0.96;
                for (let i = 0; i <= segs; i++) {
                  const t = i / segs;
                  const sx = topX + (dstX - topX) * t;
                  const sy = topY + (dstY - topY) * t;
                  ctx.fillStyle = mOut;
                  ctx.fillRect(Math.round(sx - 2), Math.round(sy - 1), 5, 3);
                  ctx.fillStyle = mMid;
                  ctx.fillRect(Math.round(sx - 1), Math.round(sy - 1), 3, 3);
                  ctx.fillStyle = i % 2 === 0 ? mCore : mIn;
                  ctx.fillRect(Math.round(sx), Math.round(sy - 1), 1, 3);
                }
                // Glowing molten splash droplets bouncing cleanly off the cast-iron ingot mold rim!
                for (let d = 0; d < 6; d++) {
                  const dp = (now / 360 + d * 0.17) % 1;
                  const ang = -Math.PI * 0.85 + (d / 5) * Math.PI * 0.7;
                  const dx = Math.cos(ang) * dp * 12;
                  const dy = Math.sin(ang) * dp * 9 + dp * dp * 7;
                  ctx.globalAlpha = 1 - dp;
                  ctx.fillStyle = d % 2 === 0 ? mCore : mIn;
                  ctx.fillRect(Math.round(dstX + dx), Math.round(dstY + dy), pxSz, pxSz);
                }
                drawCallout(smithSpec.beatCallout, dstX, topY - 16 - Math.sin(sp * Math.PI) * 5, smithSpec.accentColor, 0.98);
              } else if (smithSpec.stage === 'forge_hammer' || smithSpec.stage === 'armor_shape') {
                // Heavy blacksmith hammer impact locked DEAD-CENTER ON TOP of the horned anvil steel face!
                const isHit = smithSpec.pose === 'skill_smith_strike';
                const bp = (now % 310) / 310;
                const hitX = anvilPt.x;
                const hitY = anvilPt.y - 2;
                if (isHit) {
                  // Crisp impact shockwave flash ring centered right on top of the anvil workpiece
                  ctx.globalAlpha = Math.max(0, 0.88 - bp * 0.75);
                  ctx.strokeStyle = mCore;
                  ctx.lineWidth = 1.6;
                  ctx.beginPath();
                  ctx.ellipse(hitX, hitY, 4 + bp * 14, 2 + bp * 6, 0, 0, Math.PI * 2);
                  ctx.stroke();
                  // Blazing spark fountain erupting straight off the hammered steel on the anvil!
                  for (let k = 0; k < 9; k++) {
                    const ang = -Math.PI * 0.95 + (k / 8) * Math.PI * 0.9;
                    const dist = 3 + bp * ts * 0.56;
                    const sx = hitX + Math.cos(ang) * dist;
                    const sy = hitY - 1 + Math.sin(ang) * dist + bp * bp * 11;
                    ctx.globalAlpha = Math.max(0, 1 - bp);
                    ctx.fillStyle = k % 3 === 0 ? mCore : k % 3 === 1 ? mIn : mMid;
                    ctx.fillRect(Math.round(sx), Math.round(sy), k % 2 === 0 ? pxSz : Math.max(2, pxSz - 1), pxSz);
                  }
                  drawCallout(smithSpec.beatCallout, hitX, hitY - 20 - bp * 6, smithSpec.accentColor, 1.0);
                }
              } else if (smithSpec.stage === 'armor_rivet') {
                // Precision armor chasing & riveting locked right onto the Armor Bench / Quarry Armor Stake!
                const isTap = smithSpec.pose === 'skill_smith_rivet_b';
                const bp = (now % 220) / 220;
                const rivX = armorPt.x;
                const rivY = armorPt.y - 2;
                if (isTap) {
                  ctx.globalAlpha = Math.max(0, 1 - bp * 0.85);
                  ctx.fillStyle = '#ffffff';
                  ctx.fillRect(Math.round(rivX - 5), Math.round(rivY), 11, 1);
                  ctx.fillRect(Math.round(rivX), Math.round(rivY - 5), 1, 11);
                  for (let k = 0; k < 5; k++) {
                    const ang = -Math.PI + (k / 4) * Math.PI;
                    const sx = rivX + Math.cos(ang) * (3 + bp * 10);
                    const sy = rivY + Math.sin(ang) * (3 + bp * 8) + bp * bp * 5;
                    ctx.fillStyle = k % 2 === 0 ? smithSpec.sheenColor : '#fde047';
                    ctx.fillRect(Math.round(sx), Math.round(sy), pxSz, pxSz);
                  }
                }
                drawCallout(smithSpec.beatCallout, rivX, rivY - 18 - Math.sin(sp * Math.PI) * 5, smithSpec.accentColor, 0.94);
              } else if (smithSpec.stage === 'forge_quench') {
                // Massive billowing white-cyan steam plume & water splashes bursting straight from the Quench Barrel water rim!
                const qx = quenchPt.x;
                const qy = quenchPt.y;
                for (let sm = 0; sm < 9; sm++) {
                  const ph = (now / 620 + sm * 0.11) % 1;
                  const sx = qx + Math.sin(ph * 7 + sm * 1.9) * (5 + ph * 8);
                  const sy = qy - ph * ts * 0.95;
                  const sz = Math.round(pxSz * (1.2 + ph * 1.3));
                  ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.82;
                  ctx.fillStyle = sm % 3 === 0 ? '#ffffff' : sm % 3 === 1 ? '#e0f2fe' : smithSpec.steamColor;
                  ctx.fillRect(Math.round(sx - sz / 2), Math.round(sy - sz / 2), sz, sz);
                }
                for (let d = 0; d < 4; d++) {
                  const dp = (now / 420 + d * 0.25) % 1;
                  ctx.globalAlpha = 1 - dp;
                  ctx.fillStyle = '#38bdf8';
                  ctx.fillRect(Math.round(qx + (d - 1.5) * 6 * dp), Math.round(qy - Math.sin(dp * Math.PI) * 8), 2, 2);
                }
                drawCallout(smithSpec.beatCallout, qx, qy - 24 - sp * 8, '#7dd3fc', Math.sin(sp * Math.PI) * 1.35);
              } else if (smithSpec.stage === 'forge_grind') {
                // Fierce golden-white rooster-tail spark stream flying straight off the spinning Sandstone Grindwheel rim!
                const gx = grindPt.x;
                const gy = grindPt.y;
                for (let s = 0; s < 10; s++) {
                  const fp = (now / 260 + s * 0.1) % 1;
                  const sx = gx - dirSign * (fp * ts * 0.68) + Math.sin(s * 2.1) * 2;
                  const sy = gy - 3 - fp * 10 + fp * fp * 13 + ((s % 3) - 1) * 2;
                  ctx.globalAlpha = 1 - fp;
                  ctx.fillStyle = s % 3 === 0 ? '#ffffff' : s % 3 === 1 ? '#fde047' : mMid;
                  ctx.fillRect(Math.round(sx), Math.round(sy), s % 2 === 0 ? pxSz + 1 : pxSz, Math.max(2, pxSz - 1));
                }
                drawCallout(smithSpec.beatCallout, gx, gy - 18 - Math.sin(sp * Math.PI) * 5, smithSpec.accentColor, 0.96);
              } else if (smithSpec.stage === 'smith_reveal') {
                // Grand Masterwork Reveal: render the ACTUAL freshly smelted/forged item sprite gleaming aloft!
                const revX = Math.round((handPt.x + offHandPt.x) * 0.5 + dirSign * 3);
                const revY = Math.round(Math.min(handPt.y, offHandPt.y) - 6);
                const liftBob = Math.sin(sp * Math.PI) * 5;
                if (smithSpec.itemId) {
                  const craftedSprite = getItemSpriteCanvas(smithSpec.itemId);
                  if (craftedSprite) {
                    const iconSz = Math.round(ts * 0.64);
                    ctx.save();
                    ctx.imageSmoothingEnabled = false;
                    ctx.globalAlpha = 0.98;
                    ctx.drawImage(
                      craftedSprite,
                      Math.round(revX - iconSz / 2),
                      Math.round(revY - iconSz * 0.78 - liftBob),
                      iconSz,
                      iconSz
                    );
                    ctx.restore();
                  }
                }
                for (let st = 0; st < 5; st++) {
                  const ang = now / 320 + (st * Math.PI * 2) / 5;
                  const rad = ts * (0.32 + Math.sin(sp * Math.PI) * 0.14);
                  const sx = Math.round(revX + Math.cos(ang) * rad);
                  const sy = Math.round(revY - 7 - liftBob + Math.sin(ang) * rad * 0.55);
                  ctx.globalAlpha = 0.74 + 0.26 * Math.sin(now / 85 + st * 1.7);
                  ctx.fillStyle = st % 2 === 0 ? smithSpec.sheenColor : '#ffffff';
                  ctx.fillRect(sx - 3, sy, 7, 1);
                  ctx.fillRect(sx, sy - 3, 1, 7);
                }
                drawCallout(
                  smithSpec.beatCallout,
                  revX,
                  Math.round(revY - 22 - liftBob - sp * 7),
                  smithSpec.accentColor,
                  Math.sin(sp * Math.PI) * 1.4
                );
              }
            } else if (activeNonFishSkill === 'smithing' && !smithSpec) {
              // Fallback molten spark burst
              const strikeCycle = (now % 640) / 640;
              if (strikeCycle >= 0.48) {
                const burstP = (strikeCycle - 0.48) / 0.52;
                ctx.globalAlpha = Math.max(0, 1 - burstP);
                for (let k = 0; k < 7; k++) {
                  const ang = -Math.PI * 0.92 + (k / 6) * Math.PI * 0.84;
                  const dist = 3 + burstP * ts * 0.54;
                  const sx = targetCx + Math.cos(ang) * dist;
                  const sy = targetCy - ts * 0.1 + Math.sin(ang) * dist + burstP * burstP * 11;
                  ctx.fillStyle = k % 3 === 0 ? '#ffffff' : k % 3 === 1 ? '#fde047' : '#f97316';
                  ctx.fillRect(Math.round(sx), Math.round(sy), k % 2 === 0 ? pxSz : Math.max(2, pxSz - 1), pxSz);
                }
              }
            } else if (activeNonFishSkill === 'herblore' && herbSpec && !isHerbWalking) {
              // 5-Stage Multi-Station Alchemy Cauldron VFX locked to Mortar, Cauldron Rim & East Vial Rack!
              const dirSign = facingLeft ? -1 : 1;
              const sp = herbSpec.stageProgress;
              const cauldronAnchors = getCauldronStationAnchors();
              const stGroundY = (p.skillTargetY + 0.95) * ts;
              const mortarX = targetCx + cauldronAnchors.mortar.x * ts;
              const mortarY = stGroundY - cauldronAnchors.mortar.yAbove * ts - 2;
              const rimX = targetCx + cauldronAnchors.cauldronRim.x * ts;
              const rimY = stGroundY - cauldronAnchors.cauldronRim.yAbove * ts;
              const vialX = targetCx + cauldronAnchors.vialRack.x * ts;
              const vialY = stGroundY - cauldronAnchors.vialRack.yAbove * ts - 2;

              if (herbSpec.stage === 'herb_grind') {
                // Crushed herb powder & botanical leaf flecks puffing directly out of the West Stone Mortar!
                const isCrush = herbSpec.pose === 'skill_brew_grind_b';
                const bp = (now % 280) / 280;
                for (let k = 0; k < 5; k++) {
                  const ang = -Math.PI * 0.9 + (k / 4) * Math.PI * 0.8;
                  const dist = 2 + bp * (isCrush ? 13 : 8);
                  const fx = mortarX + Math.cos(ang) * dist;
                  const fy = mortarY - 2 + Math.sin(ang) * dist + bp * bp * 6;
                  ctx.globalAlpha = Math.max(0, 1 - bp * 0.85);
                  ctx.fillStyle = k % 2 === 0 ? herbSpec.herbColor : '#fef08a';
                  ctx.fillRect(Math.round(fx), Math.round(fy), pxSz, pxSz);
                }
                if (isCrush) {
                  drawCallout(herbSpec.beatCallout, mortarX, mortarY - 18 - bp * 5, herbSpec.accentColor, 0.95);
                }
              } else if (herbSpec.stage === 'cauldron_infuse') {
                // Shimmering crushed herb particles raining straight down into the cauldron rim + alchemical flash!
                for (let k = 0; k < 7; k++) {
                  const dp = (now / 420 + k / 7) % 1;
                  const sx = rimX + (k - 3) * 2.2;
                  const sy = handPt.y + (rimY - handPt.y) * dp;
                  ctx.globalAlpha = Math.sin(dp * Math.PI) * 0.95;
                  ctx.fillStyle = k % 2 === 0 ? herbSpec.herbColor : herbSpec.brewHi;
                  ctx.fillRect(Math.round(sx), Math.round(sy), pxSz, pxSz);
                }
                ctx.globalAlpha = 0.45 * Math.sin(sp * Math.PI);
                ctx.fillStyle = herbSpec.brewColor;
                ctx.beginPath();
                ctx.ellipse(rimX, rimY, ts * 0.28, ts * 0.1, 0, 0, Math.PI * 2);
                ctx.fill();
                drawCallout(herbSpec.beatCallout, rimX, rimY - 20 - sp * 6, herbSpec.accentColor, Math.sin(sp * Math.PI) * 1.25);
              } else if (herbSpec.stage === 'cauldron_stir') {
                // Live continuous circular oak ladle stirring directly INSIDE the cauldron's open brew rim!
                const stir = computeCauldronStirGeometry(rimX, rimY, handPt.x, handPt.y, ts, now);
                const cell = spriteDrawSize / 48;
                const swirlRx = ts * 0.145;
                const swirlRy = ts * 0.044;

                // 1. Swirling potion vortex wake inside the cauldron rim trailing behind the submerged ladle bowl
                for (let t = 4; t >= 1; t--) {
                  const wakeAng = stir.stirAngle - t * 0.42;
                  const wx = rimX + Math.cos(wakeAng) * swirlRx;
                  const wy = rimY + Math.sin(wakeAng) * swirlRy;
                  ctx.globalAlpha = (1 - t / 5) * 0.85;
                  ctx.fillStyle = t <= 2 ? '#ffffff' : herbSpec.brewHi;
                  ctx.fillRect(Math.round(wx - cell), Math.round(wy - cell * 0.5), Math.max(2, Math.round(cell * 2.2)), Math.max(1, Math.round(cell * 1.1)));
                }

                // 2. Pixel-crisp carved oak ladle shaft angling cleanly OVER the rim down into (tipX, tipY)
                const shaftDist = Math.hypot(stir.tipX - stir.handleTopX, stir.tipY - stir.handleTopY);
                const shaftSteps = Math.max(6, Math.ceil(shaftDist / Math.max(1, cell * 0.75)));
                const outSz = Math.max(3, Math.round(cell * 2.5));
                const coreSz = Math.max(2, Math.round(cell * 1.35));
                ctx.globalAlpha = 1;
                ctx.fillStyle = '#1c140f';
                for (let s = 0; s <= shaftSteps; s++) {
                  const u = s / shaftSteps;
                  const lx = stir.handleTopX + (stir.tipX - stir.handleTopX) * u;
                  const ly = stir.handleTopY + (stir.tipY - stir.handleTopY) * u;
                  ctx.fillRect(Math.round(lx - outSz * 0.5), Math.round(ly - outSz * 0.5), outSz, outSz);
                }
                for (let s = 0; s <= shaftSteps; s++) {
                  const u = s / shaftSteps;
                  const lx = stir.handleTopX + (stir.tipX - stir.handleTopX) * u;
                  const ly = stir.handleTopY + (stir.tipY - stir.handleTopY) * u;
                  ctx.fillStyle = '#7a4b26';
                  ctx.fillRect(Math.round(lx - coreSz * 0.5), Math.round(ly - coreSz * 0.5), coreSz, coreSz);
                  ctx.fillStyle = '#c88d55';
                  ctx.fillRect(Math.round(lx - coreSz * 0.5), Math.round(ly - coreSz * 0.5), Math.max(1, Math.round(cell * 0.7)), Math.max(1, Math.round(cell * 0.7)));
                }

                // 3. Foaming potion-colored meniscus ring right where the ladle breaks the liquid surface!
                ctx.globalAlpha = 0.96;
                ctx.fillStyle = herbSpec.brewColor;
                ctx.fillRect(Math.round(stir.tipX - cell * 2.4), Math.round(stir.tipY - cell * 0.4), Math.max(4, Math.round(cell * 4.8)), Math.max(2, Math.round(cell * 1.5)));
                ctx.fillStyle = herbSpec.brewHi;
                ctx.fillRect(Math.round(stir.tipX - cell * 1.8), Math.round(stir.tipY - cell * 0.7), Math.max(3, Math.round(cell * 3.6)), Math.max(1, Math.round(cell * 1.0)));
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(Math.round(stir.tipX - cell * 0.8), Math.round(stir.tipY - cell * 0.6), Math.max(2, Math.round(cell * 1.6)), Math.max(1, Math.round(cell * 0.9)));

                // 4. Foreground finger clasp wrapping cleanly around the oak handle at the hero's gripping wrist
                ctx.globalAlpha = 1;
                ctx.fillStyle = '#1c140f';
                ctx.fillRect(Math.round(stir.gripX - cell * 1.3), Math.round(stir.gripY - cell * 1.1), Math.max(3, Math.round(cell * 2.6)), Math.max(3, Math.round(cell * 2.2)));
                ctx.fillStyle = '#f2c6a0';
                ctx.fillRect(Math.round(stir.gripX - cell * 0.85), Math.round(stir.gripY - cell * 0.65), Math.max(2, Math.round(cell * 1.7)), Math.max(2, Math.round(cell * 1.3)));

                // 5. Rising potion-colored effervescent bubbles & curling alchemical aroma ribbons!
                for (let b = 0; b < 6; b++) {
                  const bp = (now / 620 + b / 6) % 1;
                  const bx = rimX + Math.cos(bp * Math.PI * 2 + b * 1.2) * (ts * 0.17);
                  const by = rimY - bp * ts * 0.62;
                  ctx.globalAlpha = Math.sin(bp * Math.PI) * 0.92;
                  ctx.fillStyle = b % 3 === 0 ? herbSpec.brewColor : b % 3 === 1 ? herbSpec.brewHi : '#ffffff';
                  ctx.fillRect(Math.round(bx), Math.round(by), b % 2 === 0 ? pxSz + 1 : pxSz, pxSz);
                }
                drawCallout(herbSpec.beatCallout, rimX, rimY - 22 - Math.sin(sp * Math.PI) * 5, herbSpec.accentColor, 0.92);
              } else if (herbSpec.stage === 'vial_bottle') {
                // Glowing liquid potion stream pouring into the glass crystal flask on the East Vial Rack!
                const cell = spriteDrawSize / 48;
                const streamTopY = handPt.y + cell;
                const streamH = Math.max(4, Math.round(vialY - streamTopY));
                ctx.globalAlpha = 0.95;
                // Tint the hero's held crystal flask with the exact active potion color!
                const flaskX = facingLeft ? offHandPt.x - cell * 6 : offHandPt.x + cell * 3;
                ctx.fillStyle = herbSpec.brewColor;
                ctx.fillRect(Math.round(flaskX), Math.round(offHandPt.y + cell), Math.max(2, Math.round(cell * 3)), Math.max(2, Math.round(cell * 3)));
                ctx.fillStyle = herbSpec.brewColor;
                ctx.fillRect(Math.round(vialX - 1), Math.round(streamTopY), 3, streamH);
                ctx.fillStyle = herbSpec.brewHi;
                ctx.fillRect(Math.round(vialX), Math.round(streamTopY), 1, streamH);
                for (let s = 0; s < 4; s++) {
                  const sp2 = (now / 380 + s * 0.25) % 1;
                  ctx.globalAlpha = 1 - sp2;
                  ctx.fillStyle = s % 2 === 0 ? '#ffffff' : herbSpec.brewHi;
                  ctx.fillRect(Math.round(vialX + (s - 1.5) * 4 * sp2), Math.round(vialY - sp2 * 10), 2, 2);
                }
                drawCallout(herbSpec.beatCallout, vialX, vialY - 18 - sp * 6, herbSpec.accentColor, 0.96);
              } else if (herbSpec.stage === 'brew_reveal') {
                // Grand Potion Reveal: hoist the ACTUAL brewed elixir/potion sprite aloft with alchemy sparkles!
                const revX = Math.round((handPt.x + offHandPt.x) * 0.5 + dirSign * 3);
                const revY = Math.round(Math.min(handPt.y, offHandPt.y) - 6);
                const liftBob = Math.sin(sp * Math.PI) * 4;
                if (herbSpec.itemId) {
                  const potionSprite = getItemSpriteCanvas(herbSpec.itemId);
                  if (potionSprite) {
                    const iconSz = Math.round(ts * 0.6);
                    ctx.save();
                    ctx.imageSmoothingEnabled = false;
                    ctx.globalAlpha = 0.98;
                    ctx.drawImage(
                      potionSprite,
                      Math.round(revX - iconSz / 2),
                      Math.round(revY - iconSz * 0.78 - liftBob),
                      iconSz,
                      iconSz
                    );
                    ctx.restore();
                  }
                }
                for (let st = 0; st < 4; st++) {
                  const ang = now / 300 + (st * Math.PI) / 2;
                  const rad = ts * (0.28 + Math.sin(sp * Math.PI) * 0.12);
                  const sx = Math.round(revX + Math.cos(ang) * rad);
                  const sy = Math.round(revY - 7 - liftBob + Math.sin(ang) * rad * 0.55);
                  ctx.globalAlpha = 0.75 + 0.25 * Math.sin(now / 90 + st * 1.5);
                  ctx.fillStyle = st % 2 === 0 ? herbSpec.brewHi : '#ffffff';
                  ctx.fillRect(sx - 3, sy, 7, 1);
                  ctx.fillRect(sx, sy - 3, 1, 7);
                }
                drawCallout(herbSpec.beatCallout, revX, revY - 22 - liftBob - sp * 6, herbSpec.accentColor, Math.sin(sp * Math.PI) * 1.4);
              }
            } else if (activeNonFishSkill === 'herblore') {
              // Crisp Herb Patch Foraging shears snip petals & dew sparkle right over the herb bush!
              const isSnip = pose === 'skill_forage_snip';
              const bp = (now % 260) / 260;
              if (isSnip) {
                ctx.globalAlpha = Math.max(0, 0.9 - bp * 0.8);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(Math.round(targetCx - 4), Math.round(targetCy + 2), 9, 1);
                ctx.fillRect(Math.round(targetCx), Math.round(targetCy - 2), 1, 9);
              }
              for (let h = 0; h < 5; h++) {
                const ph = (now / 880 + h * 0.2) % 1;
                const hx = targetCx + Math.sin(ph * 6.5 + h * 1.9) * (ts * 0.24);
                const hy = targetCy + ts * 0.04 - ph * ts * 0.44;
                ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.92;
                ctx.fillStyle = h % 3 === 0 ? '#4ade80' : h % 3 === 1 ? '#fef08a' : '#86efac';
                ctx.fillRect(Math.round(hx), Math.round(hy), pxSz, pxSz);
              }
            } else if (activeNonFishSkill === 'runecrafting' && runeSpec && !isRuneWalking) {
              // 6-Act Elemental Runic Altar Attunement VFX locked to Altar Dais, Runestone Pillars & Crystal!
              const dirSign = facingLeft ? -1 : 1;
              const sp = runeSpec.stageProgress;
              const altarAnchors = getRuneAltarStationAnchors();
              const stGroundY = (p.skillTargetY + 0.96) * ts;
              const daisX = targetCx + altarAnchors.dais.x * ts;
              const daisY = stGroundY - altarAnchors.dais.yAbove * ts;
              const crystalX = targetCx + altarAnchors.crystal.x * ts;
              const crystalY = stGroundY - altarAnchors.crystal.yAbove * ts;
              const westX = targetCx + altarAnchors.westPillar.x * ts;
              const westY = stGroundY - altarAnchors.westPillar.yAbove * ts;
              const eastX = targetCx + altarAnchors.eastPillar.x * ts;
              const eastY = stGroundY - altarAnchors.eastPillar.yAbove * ts;
              const pCol = runeSpec.primaryColor;
              const gCol = runeSpec.glowColor;
              const cCol = runeSpec.coreColor;

              if (runeSpec.stage === 'place_essence') {
                // Soft elemental pulse radiating from the raw essence crystal placed onto the carved dais!
                ctx.globalAlpha = Math.sin(sp * Math.PI) * 0.85;
                ctx.strokeStyle = pCol;
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.ellipse(daisX, daisY - 2, 5 + sp * 12, 3 + sp * 6, 0, 0, Math.PI * 2);
                ctx.stroke();
                drawCallout(runeSpec.beatCallout, daisX, daisY - 22 - sp * 5, runeSpec.accentColor, Math.sin(sp * Math.PI) * 1.2);
              } else if (runeSpec.stage === 'inscribe_west' || runeSpec.stage === 'inscribe_east') {
                // Tracing glowing elemental runes directly onto the West or East standing runestone pillar!
                const px0 = runeSpec.stage === 'inscribe_west' ? westX : eastX;
                const py0 = runeSpec.stage === 'inscribe_west' ? westY : eastY;
                const bp = (now % 280) / 280;
                ctx.globalAlpha = 0.92;
                // Luminous glyph trace cross/diamond drawn on the runestone face
                ctx.fillStyle = pCol;
                ctx.fillRect(Math.round(px0 - 4), Math.round(py0 - 1), 9, 2);
                ctx.fillRect(Math.round(px0 - 1), Math.round(py0 - 5), 2, 10);
                ctx.fillStyle = cCol;
                ctx.fillRect(Math.round(px0 - 1), Math.round(py0 - 2), 2, 4);
                for (let k = 0; k < 5; k++) {
                  const kp = (bp + k * 0.2) % 1;
                  const ang = kp * Math.PI * 2 + k;
                  ctx.globalAlpha = (1 - kp) * 0.92;
                  ctx.fillStyle = k % 2 === 0 ? cCol : gCol;
                  ctx.fillRect(Math.round(px0 + Math.cos(ang) * (3 + kp * 10)), Math.round(py0 + Math.sin(ang) * (3 + kp * 9)), pxSz, pxSz);
                }
                drawCallout(runeSpec.beatCallout, px0, py0 - 20 - bp * 5, runeSpec.accentColor, 0.94);
              } else if (runeSpec.stage === 'channel_surge' || runeSpec.stage === 'bind_rune') {
                // Twin stepped elemental ley-beams streaming from hero palms STRAIGHT into the levitating altar crystal!
                const isBind = runeSpec.stage === 'bind_rune';
                const srcX = (handPt.x + offHandPt.x) * 0.5;
                const srcY = (handPt.y + offHandPt.y) * 0.5 - 2;
                const steps = 10;
                for (let i = 0; i <= steps; i++) {
                  const frac = i / steps;
                  const wave = Math.sin(frac * Math.PI * 2 - now / (isBind ? 75 : 105)) * (isBind ? 4.2 : 3.0) * Math.sin(frac * Math.PI);
                  const bx = srcX + (crystalX - srcX) * frac;
                  const by = srcY + (crystalY - srcY) * frac + wave;
                  ctx.fillStyle = i % 3 === 0 ? cCol : i % 3 === 1 ? pCol : gCol;
                  ctx.globalAlpha = 0.78 + 0.22 * Math.sin(now / 70 + i);
                  ctx.fillRect(Math.round(bx - pxSz * 0.5), Math.round(by - pxSz * 0.5), isBind ? pxSz + 1 : pxSz, isBind ? pxSz + 1 : pxSz);
                }
                // Converging elemental condensation ring during bind_rune!
                if (isBind) {
                  const rad = Math.max(3, (1 - sp) * ts * 0.55);
                  ctx.globalAlpha = 0.85;
                  ctx.strokeStyle = cCol;
                  ctx.lineWidth = 2;
                  ctx.beginPath();
                  ctx.arc(daisX, daisY - 4, rad, 0, Math.PI * 2);
                  ctx.stroke();
                }
                drawCallout(runeSpec.beatCallout, crystalX, crystalY - 14 - Math.sin(sp * Math.PI) * 5, runeSpec.accentColor, 0.96);
              } else if (runeSpec.stage === 'rune_reveal') {
                // Grand Rune Reveal: hoist the ACTUAL freshly attuned rune sprite gleaming aloft!
                const revX = Math.round((handPt.x + offHandPt.x) * 0.5 + dirSign * 3);
                const revY = Math.round(Math.min(handPt.y, offHandPt.y) - 6);
                const liftBob = Math.sin(sp * Math.PI) * 5;
                if (runeSpec.itemId) {
                  const runeSprite = getItemSpriteCanvas(runeSpec.itemId);
                  if (runeSprite) {
                    const iconSz = Math.round(ts * 0.62);
                    ctx.save();
                    ctx.imageSmoothingEnabled = false;
                    ctx.globalAlpha = 0.98;
                    ctx.drawImage(
                      runeSprite,
                      Math.round(revX - iconSz / 2),
                      Math.round(revY - iconSz * 0.78 - liftBob),
                      iconSz,
                      iconSz
                    );
                    ctx.restore();
                  }
                }
                for (let st = 0; st < 5; st++) {
                  const ang = now / 280 + (st * Math.PI * 2) / 5;
                  const rad = ts * (0.3 + Math.sin(sp * Math.PI) * 0.14);
                  const sx = Math.round(revX + Math.cos(ang) * rad);
                  const sy = Math.round(revY - 7 - liftBob + Math.sin(ang) * rad * 0.55);
                  ctx.globalAlpha = 0.76 + 0.24 * Math.sin(now / 80 + st * 1.5);
                  ctx.fillStyle = st % 2 === 0 ? pCol : cCol;
                  ctx.fillRect(sx - 3, sy, 7, 1);
                  ctx.fillRect(sx, sy - 3, 1, 7);
                }
                drawCallout(runeSpec.beatCallout, revX, revY - 22 - liftBob - sp * 7, runeSpec.accentColor, Math.sin(sp * Math.PI) * 1.4);
              }
            } else if (activeNonFishSkill === 'runecrafting') {
              // Crisp pixel-stepped arcane tether beam + orbiting rune motes siphoning from Essence Monolith!
              const primCol = '#38bdf8';
              const hiCol = '#e0f2fe';
              const srcX = (handPt.x + offHandPt.x) * 0.5;
              const srcY = (handPt.y + offHandPt.y) * 0.5 - 2;
              const dstX = targetCx;
              const dstY = targetCy - ts * 0.2;
              const steps = 9;
              for (let i = 0; i <= steps; i++) {
                const frac = i / steps;
                const wave = Math.sin(frac * Math.PI * 2 - now / 110) * 3.5 * Math.sin(frac * Math.PI);
                const bx = srcX + (dstX - srcX) * frac;
                const by = srcY + (dstY - srcY) * frac + wave;
                ctx.fillStyle = i % 2 === 0 ? primCol : hiCol;
                ctx.globalAlpha = 0.72 + 0.28 * Math.sin(now / 90 + i);
                ctx.fillRect(Math.round(bx - pxSz * 0.5), Math.round(by - pxSz * 0.5), pxSz, pxSz);
              }
              ctx.globalAlpha = 0.95;
              for (let r = 0; r < 3; r++) {
                const ang = now / 340 + (r * Math.PI * 2) / 3;
                const rx = dstX + Math.cos(ang) * (ts * 0.32);
                const ry = dstY + Math.sin(ang) * (ts * 0.14);
                ctx.fillStyle = r === 0 ? '#ffffff' : primCol;
                ctx.fillRect(Math.round(rx), Math.round(ry), pxSz, pxSz);
              }
            } else if (activeNonFishSkill === 'fletching' || activeNonFishSkill === 'crafting') {
              const isFletch = activeNonFishSkill === 'fletching';
              const workX = (handPt.x + targetCx) * 0.5;
              const workY = (handPt.y + targetCy) * 0.5;
              const bob = Math.sin(now / 140) * 2.2;
              // Crisp artisan tool glint right between hero's hands and bench top
              ctx.fillStyle = isFletch ? '#e2e8f0' : '#fef08a';
              ctx.fillRect(Math.round(handPt.x - 1), Math.round(handPt.y - 1 + bob * 0.5), 4, 2);
              for (let i = 0; i < 3; i++) {
                const t = ((now / 420) + i * 0.33) % 1;
                const pxX = Math.round(workX + Math.sin(now / 130 + i * 2.2) * (ts * 0.18));
                const pxY = Math.round(workY - t * ts * 0.28 + bob);
                ctx.globalAlpha = Math.max(0.15, 1 - t);
                ctx.fillStyle = isFletch
                  ? (i === 0 ? '#fde68a' : i === 1 ? '#2dd4bf' : '#b45309')
                  : (i === 0 ? '#ffffff' : i === 1 ? '#38bdf8' : '#fbbf24');
                ctx.fillRect(pxX, pxY, 2, 2);
              }
            } else if (activeNonFishSkill === 'woodcutting' && gatherSwingVis) {
              const dirSign = facingLeft ? -1 : 1;
              const notchX = targetCx - dirSign * ts * 0.11;
              const notchY = targetCy + ts * 0.2;

              // 1. Crisp 16-bit curved steel cleave arc sweeping overhead down into the trunk notch!
              if (gatherSwingVis.cleaveArcAlpha > 0.04) {
                const arcPivotX = handPt.x - dirSign * ts * 0.08;
                const arcPivotY = handPt.y + ts * 0.04;
                const arcR = ts * 0.56;
                const sweepEnd = -Math.PI * 0.08;
                const sweepStart = -Math.PI * 0.78;
                const headT = 0.25 + gatherSwingVis.cleaveArcProgress * 0.75;
                const tailT = Math.max(0, headT - 0.58);
                const segs = 10;
                for (let s = 0; s <= segs; s++) {
                  const u = tailT + (headT - tailT) * (s / segs);
                  const localAng = sweepStart + (sweepEnd - sweepStart) * u;
                  const ax = arcPivotX + Math.cos(localAng) * arcR * dirSign;
                  const ay = arcPivotY + Math.sin(localAng) * arcR;
                  const fade = (s / segs) * gatherSwingVis.cleaveArcAlpha;
                  const w = s >= segs - 2 ? pxSz * 2 : pxSz;
                  ctx.globalAlpha = Math.max(0, Math.min(0.95, fade * 0.72));
                  ctx.fillStyle = s >= segs - 3 ? '#ffffff' : '#e2e8f0';
                  ctx.fillRect(Math.round(ax - w * 0.5), Math.round(ay - pxSz * 0.5), w, pxSz);
                  if (s >= 3) {
                    const innerX = arcPivotX + Math.cos(localAng) * (arcR - pxSz * 1.4) * dirSign;
                    const innerY = arcPivotY + Math.sin(localAng) * (arcR - pxSz * 1.4);
                    ctx.globalAlpha = Math.max(0, Math.min(0.7, fade * 0.42));
                    ctx.fillStyle = '#fde68a';
                    ctx.fillRect(Math.round(innerX - pxSz * 0.5), Math.round(innerY - pxSz * 0.5), pxSz, pxSz);
                  }
                }
              }

              // 2. Monotonic axe-bite notch flash & outward-flying bark splinters right at the trunk!
              if (gatherSwingVis.isImpacting) {
                const bp = gatherSwingVis.impactProgress;
                if (bp < 0.42) {
                  const flashA = 1 - bp / 0.42;
                  ctx.globalAlpha = flashA * 0.94;
                  ctx.fillStyle = '#ffffff';
                  // Diagonal wedge-bite flash matching the -26° axe cut
                  ctx.fillRect(Math.round(notchX - dirSign * 3), Math.round(notchY - 4), 2, 8);
                  ctx.fillRect(Math.round(notchX - dirSign * 1), Math.round(notchY - 2), 4, 2);
                }
                // Pale sapwood chips & darker bark curls kicking back outward from the trunk notch
                ctx.globalAlpha = Math.max(0, 1 - bp * 0.95);
                for (let c = 0; c < 6; c++) {
                  const spread = -0.95 + (c / 5) * 1.25;
                  const speed = 10 + (c % 3) * 5;
                  const sx = notchX - dirSign * (2 + bp * speed * Math.cos(spread * 0.55));
                  const sy = notchY + Math.sin(spread) * (3 + bp * 11) + bp * bp * 9;
                  ctx.fillStyle = c % 3 === 0 ? '#fef3c7' : c % 3 === 1 ? '#e2be8a' : '#8b5a2b';
                  const cw = c % 2 === 0 ? pxSz + 1 : pxSz;
                  ctx.fillRect(Math.round(sx), Math.round(sy), cw, pxSz);
                }
              }
            } else if (activeNonFishSkill === 'mining' && gatherSwingVis) {
              const dirSign = facingLeft ? -1 : 1;
              const strikeX = targetCx - dirSign * ts * 0.14;
              const strikeY = targetCy + ts * 0.12;

              // 1. Steep curved overhead steel/amber pickaxe smash arc sweeping into the ore seam!
              if (gatherSwingVis.cleaveArcAlpha > 0.04) {
                const arcPivotX = handPt.x - dirSign * ts * 0.06;
                const arcPivotY = handPt.y + ts * 0.08;
                const arcR = ts * 0.52;
                const sweepEnd = Math.PI * 0.02;
                const sweepStart = -Math.PI * 0.8;
                const headT = 0.25 + gatherSwingVis.cleaveArcProgress * 0.75;
                const tailT = Math.max(0, headT - 0.56);
                const segs = 10;
                for (let s = 0; s <= segs; s++) {
                  const u = tailT + (headT - tailT) * (s / segs);
                  const localAng = sweepStart + (sweepEnd - sweepStart) * u;
                  const ax = arcPivotX + Math.cos(localAng) * arcR * dirSign;
                  const ay = arcPivotY + Math.sin(localAng) * arcR;
                  const fade = (s / segs) * gatherSwingVis.cleaveArcAlpha;
                  const w = s >= segs - 2 ? pxSz * 2 : pxSz;
                  ctx.globalAlpha = Math.max(0, Math.min(0.95, fade * 0.75));
                  ctx.fillStyle = s >= segs - 3 ? '#ffffff' : '#cbd5e1';
                  ctx.fillRect(Math.round(ax - w * 0.5), Math.round(ay - pxSz * 0.5), w, pxSz);
                  if (s >= 3) {
                    const innerX = arcPivotX + Math.cos(localAng) * (arcR - pxSz * 1.4) * dirSign;
                    const innerY = arcPivotY + Math.sin(localAng) * (arcR - pxSz * 1.4);
                    ctx.globalAlpha = Math.max(0, Math.min(0.72, fade * 0.48));
                    ctx.fillStyle = '#fbbf24';
                    ctx.fillRect(Math.round(innerX - pxSz * 0.5), Math.round(innerY - pxSz * 0.5), pxSz, pxSz);
                  }
                }
              }

              // 2. Monotonic steel impact star-spark & flying stone chips right against the ore face!
              if (gatherSwingVis.isImpacting) {
                const bp = gatherSwingVis.impactProgress;
                if (bp < 0.46) {
                  const flashA = 1 - bp / 0.46;
                  ctx.globalAlpha = flashA * 0.96;
                  ctx.fillStyle = '#ffffff';
                  ctx.fillRect(Math.round(strikeX - 5), Math.round(strikeY), 11, 2);
                  ctx.fillRect(Math.round(strikeX), Math.round(strikeY - 5), 2, 11);
                }
                ctx.globalAlpha = Math.max(0, 1 - bp * 0.94);
                for (let s = 0; s < 7; s++) {
                  const ang = -Math.PI * 0.92 + (s / 6) * Math.PI * 0.96;
                  const speed = 11 + (s % 3) * 4;
                  const sx = strikeX - dirSign * (1 + Math.abs(Math.cos(ang)) * (2 + bp * speed));
                  const sy = strikeY + Math.sin(ang) * (3 + bp * 11) + bp * bp * 9;
                  ctx.fillStyle = s % 3 === 0 ? '#fde047' : s % 3 === 1 ? '#fb923c' : '#94a3b8';
                  ctx.fillRect(Math.round(sx), Math.round(sy), pxSz, pxSz);
                }
              }
            }
            ctx.restore();
          }
        }
      });

      const mountSeatRow = activeMount ? getMountSeatLayout(activeMount.id).seatRowFrac : 0.47;
      const barY = activeMount
        ? Math.round(heroBaseY - (mountSeatRow < 0.35 ? 30 : 24))
        : isWizard
          ? Math.round(heroBaseY - ts * 0.54)
          : Math.round(heroBaseY - ts * 0.45);
      const bowDrawFill = actionVisual?.bowDrawFill;
      const bowReleaseFlash = actionVisual?.bowReleaseFlash ?? 0;
      const hasFocusBuff = Boolean(
        isSelf && this.self.buffs.some((b) => b.id === 'ranger_shadowstep' && b.expiresAt > serverNow)
      );
      const blockRemMs = isBlocking ? Math.max(0, p.blockUntil - serverNow) : 0;
      const blockRank = isSelf && this.self ? getSkillRank(this.self, 'kn_block_mastery') : 0;
      const blockTotalMs = Math.max(
        blockRemMs,
        (SPELLS.knight_shield_block.blockDurationMs ?? 1800) + blockRank * 180
      );
      const blockFill = isBlocking ? Math.min(1, blockRemMs / Math.max(1, blockTotalMs)) : 0;
      const blockMutatorForBar =
        activeCombatAction?.spellId === 'knight_shield_block'
          ? activeCombatAction.mutatorId
          : isSelf && this.self
            ? getActiveSpellMutatorId(this.self, 'knight_shield_block')
            : undefined;
      const reserveDrawSlot = (p.classId === 'ranger' && isWeightyMode && !activeMount) || isBlocking;
      const nameLabelY = reserveDrawSlot ? barY - 11 : barY - 5;
      labelDraws.push(() => {
        const barW = Math.round(ts * 0.84);
        const barX = heroBaseX + (ts - barW) / 2;
        ctx.fillStyle = 'rgba(0,0,0,0.78)';
        ctx.fillRect(barX - 1, barY - 1, barW + 2, 6);
        ctx.fillStyle = isSelf ? '#58c472' : isPartyMate ? '#5ec8f2' : '#d6a24c';
        ctx.fillRect(barX, barY, Math.max(0, barW * (p.hp / Math.max(1, p.maxHp))), 4);

        // Live Shield Block Guard Timer bar + crisp tenths countdown (e.g. "1.6s") right above the HP bar!
        if (isBlocking && blockRemMs > 0) {
          const guardBarW = Math.round(barW * 0.94);
          const guardBarX = Math.round(heroBaseX + (ts - guardBarW) / 2);
          const guardBarY = barY - 7;
          const fillW = Math.max(1, Math.round(guardBarW * blockFill));
          const isRiposte = blockMutatorForBar === 'kn_mut_block_riposte';
          const isWard = blockMutatorForBar === 'kn_mut_block_ward';
          const lowFlash = blockRemMs <= 450 && Math.floor(now / 70) % 2 === 0;
          const barCol = lowFlash
            ? '#ffffff'
            : isRiposte
              ? '#facc15'
              : isWard
                ? '#6ee7b7'
                : '#6bb8ff';
          const hiCol = isRiposte ? '#fef9c3' : isWard ? '#d1fae5' : '#e0f2fe';

          ctx.save();
          ctx.fillStyle = '#141a24';
          ctx.fillRect(guardBarX - 1, guardBarY - 1, guardBarW + 2, 6);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.fillRect(guardBarX, guardBarY, guardBarW, 4);
          ctx.fillStyle = barCol;
          ctx.fillRect(guardBarX, guardBarY, fillW, 4);
          ctx.fillStyle = hiCol;
          ctx.fillRect(guardBarX, guardBarY, fillW, 1);

          // Crisp live tenths countdown beside the guard bar (e.g. "1.6s")
          const timerText = `${Math.max(0.1, blockRemMs / 1000).toFixed(1)}s`;
          ctx.font = 'bold 10px monospace';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          const tx = guardBarX + guardBarW + 4;
          const ty = guardBarY + 2;
          ctx.lineWidth = 3;
          ctx.strokeStyle = 'rgba(10, 14, 22, 0.92)';
          ctx.strokeText(timerText, tx, ty);
          ctx.fillStyle = lowFlash ? '#ffffff' : hiCol;
          ctx.fillText(timerText, tx, ty);
          ctx.restore();
        } else if (bowDrawFill !== undefined) {
          // Sleek minimal Bowman draw-tension bar right above the HP bar (zero overlap with raised North bow!)
          const drawBarW = Math.round(barW * 0.9);
          const drawBarX = Math.round(heroBaseX + (ts - drawBarW) / 2);
          const drawBarY = barY - 6;
          const fillW = Math.max(1, Math.round(drawBarW * Math.min(1, Math.max(0, bowDrawFill))));
          ctx.save();
          if (bowReleaseFlash > 0) {
            ctx.globalAlpha = Math.max(0.15, bowReleaseFlash);
          }
          // Warm dark ink frame matching world pixel style
          ctx.fillStyle = '#1c140f';
          ctx.fillRect(drawBarX - 1, drawBarY - 1, drawBarW + 2, 5);
          ctx.fillStyle = 'rgba(28, 20, 15, 0.78)';
          ctx.fillRect(drawBarX, drawBarY, drawBarW, 3);
          // Tension ramp: warm amber -> sunlit gold (or emerald-teal under Focus) -> crisp white-gold release flash!
          const fillColor =
            bowReleaseFlash > 0
              ? '#ffffff'
              : hasFocusBuff
                ? bowDrawFill >= 0.75
                  ? '#5eead4'
                  : '#2dd4bf'
                : bowDrawFill >= 0.78
                  ? '#fde047'
                  : '#e5a93c';
          ctx.fillStyle = fillColor;
          ctx.fillRect(drawBarX, drawBarY, fillW, 3);
          // Crisp gleaming top specular pixel + bright leading tension tip
          ctx.fillStyle = bowReleaseFlash > 0 ? '#fef08a' : '#fffbeb';
          ctx.fillRect(drawBarX, drawBarY, fillW, 1);
          if (bowReleaseFlash === 0 && fillW >= 2) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(drawBarX + fillW - 1, drawBarY, 1, 3);
          }
          ctx.restore();
        }

        const nameColor = isSelf ? '#f7e1a0' : isPartyMate ? '#82d7ff' : '#e8dfd0';
        const upgradeSuffix = p.weaponUpgrade > 0 ? ` +${p.weaponUpgrade}` : '';
        const thirdCrest = p.thirdJob && THIRD_JOB_DEFS[p.thirdJob] ? `${THIRD_JOB_DEFS[p.thirdJob].crestGlyph} ` : '';
        const isDuelOpp = Boolean(this.self?.activeDuelOpponentId && p.id === this.self.activeDuelOpponentId);
        this.drawWorldLabel(
          ctx,
          `${thirdCrest}${p.name} [${p.level}]${upgradeSuffix}`,
          heroBaseX + ts / 2,
          nameLabelY,
          isDuelOpp ? '#fb923c' : p.isModerator && !isSelf ? '#fde047' : nameColor,
          isDuelOpp ? getPixelIconCanvas('sword_cross') : p.isModerator ? getPixelIconCanvas('mod_badge') : null
        );
        let topLabelY = nameLabelY - 14;
        if (p.guildTag) {
          this.drawWorldLabel(ctx, `<${p.guildTag}>`, heroBaseX + ts / 2, topLabelY, p.guildColor ?? '#f59e0b');
          topLabelY -= 13;
        }
        const resolvedTitle = isSelf ? (p.titleLabel ?? null) : (p.titleLabel ?? null);
        if (resolvedTitle) {
          this.drawWorldLabel(ctx, `«${resolvedTitle}»`, heroBaseX + ts / 2, topLabelY, '#fde68a');
          topLabelY -= 13;
        }
        if (isSelf && this.activeDialogueSpeaker?.speaker === 'player') {
          this.drawDialogueSpeechBubble(ctx, heroBaseX + ts / 2, topLabelY - 8, true, now);
        }
      });

      let bubbleAnchorY = barY - (p.guildTag ? 32 : 22) - (p.titleLabel ? 13 : 0);
      const bubbleKey = this.chatBubbles.has(p.id) ? p.id : this.chatBubbles.has(p.name) ? p.name : null;
      if (bubbleKey) {
        const bubble = this.chatBubbles.get(bubbleKey)!;
        const elapsed = now - bubble.createdAt;
        if (elapsed >= bubble.durationMs) {
          this.chatBubbles.delete(bubbleKey);
        } else {
          const anchorX = heroBaseX + ts / 2;
          const anchorY = bubbleAnchorY;
          bubbleAnchorY -= 38;
          bubbleDraws.push(() => {
            this.drawChatBubble(ctx, bubble, anchorX, anchorY, now);
          });
        }
      }

      const activeEmote = this.emotes.get(p.id);
      if (activeEmote) {
        if (now - activeEmote.createdAt >= activeEmote.durationMs) {
          this.emotes.delete(p.id);
        } else {
          const anchorX = heroBaseX + ts / 2;
          const anchorY = bubbleAnchorY;
          bubbleDraws.push(() => {
            this.drawEmoteBubble(ctx, activeEmote, anchorX, anchorY, now);
          });
        }
      }
    }

    // Prune any expired bubbles & emotes from players who left the zone
    if (this.chatBubbles.size > 0) {
      for (const [key, bubble] of this.chatBubbles.entries()) {
        if (now - bubble.createdAt >= bubble.durationMs) {
          this.chatBubbles.delete(key);
        }
      }
    }
    if (this.emotes.size > 0) {
      for (const [key, em] of this.emotes.entries()) {
        if (now - em.createdAt >= em.durationMs) {
          this.emotes.delete(key);
        }
      }
    }

    // Ground-level celebration pools & expanding rings directly underneath characters
    if (this.levelUpCelebrations.length > 0) {
      for (let i = this.levelUpCelebrations.length - 1; i >= 0; i--) {
        const cel = this.levelUpCelebrations[i];
        if (now - cel.createdAt >= cel.durationMs) {
          this.levelUpCelebrations.splice(i, 1);
          continue;
        }
        const anchor = cel.trackedPlayerId ? this.framePlayerAnchors.get(cel.trackedPlayerId) : undefined;
        if (anchor) {
          cel.worldX = anchor.cx / ts - 0.5;
          cel.worldY = anchor.footY / ts - 0.96;
        }
        const cx = anchor ? anchor.cx : (cel.worldX + 0.5) * ts;
        const footY = anchor ? anchor.footY : (cel.worldY + 0.96) * ts;
        drawLevelUpGroundPass(ctx, cel, cx, footY, ts, now);
      }
    }

    // Draw all standing world objects & entities in crisp 2.5D depth order
    yItems.sort((a, b) => a.sortY - b.sortY);
    for (const item of yItems) {
      item.draw();
    }

    // 4. Live World Projectiles (smoothly extrapolated at 60/120fps for crisp RotMG-style bullet dodging!)
    const projExtraSec = Math.min(0.06, Math.max(0, (now - this.snapshotReceivedAt) / 1000));
    if (this.snapshot.projectiles && this.snapshot.projectiles.length > 0) {
      for (const proj of this.snapshot.projectiles) {
        this.drawProjectile(ctx, proj, ts, projExtraSec, now);
      }
    }

    // Floating UI nameplates & HP bars on top (with 2D screen-space de-overlapping!)
    this.frameLabelRects.length = 0;
    for (const drawLabel of labelDraws) {
      drawLabel();
    }

    // Floating overhead player chat speech bubbles above nameplates
    for (const drawBubble of bubbleDraws) {
      drawBubble();
    }

    // 5. Combat FX (Sword Slashes, Blink Portals, Block Sparks, Dodge Bursts, AoEs & Floating Damage)
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const fx = this.effects[i];
      const elapsed = now - fx.createdAt - (fx.delayMs ?? 0);
      if (elapsed < 0) continue;
      if (elapsed >= fx.durationMs) {
        this.effects.splice(i, 1);
        continue;
      }
      const t = elapsed / fx.durationMs;

      if (fx.kind === 'slash') {
        const baseAng = fx.angle ?? Math.atan2(fx.toY - fx.fromY, fx.toX - fx.fromX);
        // Anchor right on the 1.5x hero's shoulder/blade pivot so the smear feels painted directly onto the sword!
        const cx = (fx.fromX + 0.5) * ts + Math.cos(baseAng) * ts * 0.14;
        const cy = (fx.fromY + 0.36) * ts + Math.sin(baseAng) * ts * 0.1;
        const arcR = (fx.radius ?? 1.6) * ts * 0.56;
        const pxUnit = Math.max(2, Math.round(ts / 24));
        const useClassicFx =
          this.self?.combatFeel?.mode === 'classic' && fx.sourcePlayerId === this.self?.id;
        const ak = useClassicFx ? undefined : fx.actionKind;
        // Ensure forehand ALWAYS cuts top->bottom and backhand ALWAYS cuts bottom->top whether facing left or right!
        const handDir = Math.cos(baseAng) < 0 ? -1 : 1;

        ctx.save();
        if (
          ak === 'punch_jab' ||
          ak === 'punch_cross' ||
          ak === 'punch_uppercut' ||
          fx.spellId === 'basic_unarmed_punch'
        ) {
          // Bare-Knuckle Fist Impact VFX: crisp punch speed-lines + knuckle shockwave ring (NO sword smear!)
          const isUppercut = ak === 'punch_uppercut' || fx.comboStep === 3;
          const isCross = ak === 'punch_cross' || fx.comboStep === 2;
          const reachDist = ts * (isUppercut ? 0.62 : isCross ? 0.58 : 0.5) * (0.45 + Math.min(1, t * 2.2) * 0.65);
          const impactX = cx + Math.cos(baseAng) * reachDist;
          const impactY = cy + Math.sin(baseAng) * reachDist + (isUppercut ? -ts * (0.1 + t * 0.22) : 0);
          const coreCol = isUppercut ? '#fb923c' : isCross ? '#fde68a' : '#fff7ed';
          const rimCol = isUppercut ? '#fef08a' : '#f5d0a9';
          ctx.globalAlpha = (1 - t * 0.88) * 0.96;

          // Forward pixel punch motion speed-lines
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(baseAng);
          const lineCount = isUppercut ? 4 : isCross ? 3 : 2;
          for (let li = 0; li < lineCount; li++) {
            const lat = (li - (lineCount - 1) * 0.5) * (pxUnit * 3);
            const startX = ts * (0.14 + t * 0.16);
            const len = ts * (isUppercut ? 0.44 : 0.36) * (1 - t * 0.45);
            ctx.fillStyle = li === Math.floor(lineCount / 2) ? '#ffffff' : rimCol;
            ctx.fillRect(Math.round(startX), Math.round(lat - pxUnit * 0.5), Math.max(pxUnit * 2, Math.round(len)), pxUnit);
          }
          ctx.restore();

          // Expanding knuckle air-shockwave ring right at impact point
          const ringR = ts * ((isUppercut ? 0.16 : 0.12) + t * (isUppercut ? 0.42 : 0.28));
          ctx.strokeStyle = coreCol;
          ctx.lineWidth = Math.max(2, (isUppercut ? 4 : 3) * (1 - t * 0.65));
          ctx.beginPath();
          ctx.arc(impactX, impactY, ringR, 0, Math.PI * 2);
          ctx.stroke();

          // Crisp 4-point knuckle burst flash during first half of punch
          if (t < 0.62) {
            const starR = Math.round(ts * (isUppercut ? 0.26 : 0.18) * (1 - t * 0.45));
            const ix = Math.round(impactX);
            const iy = Math.round(impactY);
            ctx.fillStyle = coreCol;
            ctx.fillRect(ix - starR, iy - pxUnit, starR * 2, pxUnit * 2);
            ctx.fillRect(ix - pxUnit, iy - starR, pxUnit * 2, starR * 2);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(ix - pxUnit * 2, iy - pxUnit * 2, pxUnit * 4, pxUnit * 4);
          }

          // Rising uppercut wind-crescent for combo finisher!
          if (isUppercut) {
            const upHead = baseAng - handDir * (1.2 - t * 0.5);
            const upTail = baseAng + handDir * (0.55 - t * 0.4);
            drawPixelSlashArc(
              ctx,
              cx + Math.cos(baseAng) * ts * 0.18,
              cy - ts * 0.08,
              arcR * 0.72,
              Math.max(pxUnit * 2, ts * 0.22 * (1 - t * 0.6)),
              upTail,
              upHead,
              '#fb923c',
              '#ffffff',
              pxUnit
            );
          }
        } else if (ak === 'paladin_cut') {
          // Paladin Hit 1: Noble radiant golden blade sweep with sun-bright edge!
          const whip = 1 - Math.pow(1 - Math.min(1, t * 1.95), 2.2);
          const headAng = baseAng + handDir * (-0.42 + whip * 1.66);
          const tailAng = baseAng - handDir * (1.2 - t * 1.24);
          const thick = Math.max(pxUnit * 2, ts * 0.34 * (1 - t * 0.65));
          ctx.globalAlpha = (1 - t * 0.88) * 0.98;
          drawPixelSlashArc(ctx, cx, cy, arcR * 1.1, thick, tailAng, headAng, '#facc15', '#ffffff', pxUnit, 'rgba(92,58,10,0.42)');
          drawPixelSlashArc(ctx, cx, cy, arcR * 0.82, Math.max(pxUnit, thick * 0.5), tailAng, headAng, '#fef08a', '#ffffff', pxUnit);
          if (t < 0.55) {
            const sx = Math.round(cx + Math.cos(headAng) * arcR * 1.1);
            const sy = Math.round(cy + Math.sin(headAng) * arcR * 1.1);
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(sx - pxUnit * 3, sy, pxUnit * 7, pxUnit);
            ctx.fillRect(sx, sy - pxUnit * 3, pxUnit, pxUnit * 7);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(sx - pxUnit, sy - pxUnit, pxUnit * 3, pxUnit * 3);
          }
        } else if (ak === 'paladin_shield_bash') {
          // Paladin Hit 2: Armored forward Shield Bash! Expanding golden tower-shield chevron wall + iron impact flash!
          const dist = ts * (0.36 + Math.min(1, t * 2.1) * 0.72);
          const halfSpan = ts * (0.48 + t * 0.28);
          ctx.globalAlpha = (1 - t * 0.86) * 0.98;
          ctx.translate(cx, cy);
          ctx.rotate(baseAng);
          // Bold outer tower-shield impact chevron wall
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = Math.max(3, 6 * (1 - t * 0.55));
          ctx.beginPath();
          ctx.moveTo(dist - ts * 0.26, -halfSpan);
          ctx.lineTo(dist + ts * 0.08, -halfSpan * 0.38);
          ctx.lineTo(dist + ts * 0.08, halfSpan * 0.38);
          ctx.lineTo(dist - ts * 0.26, halfSpan);
          ctx.stroke();
          // Blazing white-gold inner shield crest
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(dist - ts * 0.14, -halfSpan * 0.72);
          ctx.lineTo(dist + ts * 0.14, 0);
          ctx.lineTo(dist - ts * 0.14, halfSpan * 0.72);
          ctx.stroke();
          // Metallic pushback spark streaks shooting forward off the shield boss!
          for (let s = -1; s <= 1; s++) {
            const sx = dist + ts * (0.14 + t * 0.42);
            const sy = s * ts * 0.22;
            ctx.fillStyle = s === 0 ? '#ffffff' : '#fef08a';
            ctx.fillRect(Math.round(sx), Math.round(sy - pxUnit * 0.5), pxUnit * 4, pxUnit);
          }
        } else if (ak === 'paladin_sun_chop') {
          // Paladin Hit 3: Radiant overhead Sun-Chop + mini vertical sky-light beam crashing onto target!
          const tx0 = (fx.toX + 0.5) * ts;
          const ty0 = (fx.toY + 0.52) * ts;
          const snap = (v: number) => Math.round(v / pxUnit) * pxUnit;
          // Mini golden cathedral sun-shaft dropping right onto the struck target!
          const beamW = snap(ts * 0.78 * (1 - t * 0.52));
          ctx.globalAlpha = (1 - t * 0.88) * 0.65;
          ctx.fillStyle = '#facc15';
          ctx.fillRect(snap(tx0 - beamW / 2), snap(ty0 - ts * 2.8), beamW, snap(ts * 2.95));
          ctx.fillStyle = '#ffffff';
          const coreW = Math.max(pxUnit * 2, snap(beamW * 0.36));
          ctx.fillRect(snap(tx0 - coreW / 2), snap(ty0 - ts * 2.8), coreW, snap(ts * 2.95));
          // Overhead golden blade-chop arc!
          const chopHead = baseAng + handDir * (0.34 + t * 0.46);
          const chopTail = baseAng - handDir * (1.68 - t * 0.96);
          ctx.globalAlpha = (1 - t * 0.86) * 0.98;
          drawPixelSlashArc(ctx, cx, cy - ts * 0.1, arcR * 1.18, Math.max(pxUnit * 3, ts * 0.38 * (1 - t * 0.52)), chopTail, chopHead, '#fde047', '#ffffff', pxUnit, 'rgba(92,58,10,0.45)');
          // Ground cross-glint right where the sun-chop hits!
          const crossR = Math.round(ts * (0.28 + t * 0.32));
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(snap(tx0 - crossR), snap(ty0 - pxUnit), crossR * 2, pxUnit * 2);
          ctx.fillRect(snap(tx0 - pxUnit), snap(ty0 - crossR * 0.65), pxUnit * 2, Math.round(crossR * 1.3));
        } else if (ak === 'zerk_wide_rip') {
          // Berserker Hit 1: Heavy 120° wide crimson-obsidian Greataxe cleave rip!
          const whip = 1 - Math.pow(1 - Math.min(1, t * 1.8), 2.2);
          const headAng = baseAng + handDir * (-0.52 + whip * 2.05);
          const tailAng = baseAng - handDir * (1.38 - t * 1.32);
          const thick = Math.max(pxUnit * 3, ts * 0.42 * (1 - t * 0.52));
          ctx.globalAlpha = (1 - t * 0.85) * 0.98;
          drawPixelSlashArc(ctx, cx, cy, arcR * 1.24, thick, tailAng, headAng, '#1c0a0e', '#dc2626', pxUnit);
          drawPixelSlashArc(ctx, cx, cy, arcR * 1.18, Math.max(pxUnit * 2, thick * 0.72), tailAng, headAng, '#dc2626', '#fb923c', pxUnit);
          drawPixelSlashArc(ctx, cx, cy, arcR * 0.86, Math.max(pxUnit, thick * 0.38), tailAng, headAng, '#fb923c', '#ffffff', pxUnit);
        } else if (ak === 'zerk_heavy_chop') {
          // Berserker Hit 2: Brutal overhead Greataxe execution chop cracking earth + flying crimson magma clods!
          const tx0 = (fx.toX + 0.5) * ts;
          const ty0 = (fx.toY + 0.56) * ts;
          const snap = (v: number) => Math.round(v / pxUnit) * pxUnit;
          ctx.globalAlpha = (1 - t * 0.84) * 0.98;
          // Heavy vertical axe cleave crashing straight down onto the target!
          const slamH = Math.round(ts * (1.28 - t * 0.52));
          ctx.fillStyle = '#1c0a0e';
          ctx.fillRect(snap(tx0 - pxUnit * 2.5), snap(ty0 - slamH), pxUnit * 5, slamH + pxUnit * 2);
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(snap(tx0 - pxUnit * 1.5), snap(ty0 - slamH + pxUnit), pxUnit * 3, slamH);
          ctx.fillStyle = '#fb923c';
          ctx.fillRect(snap(tx0 - pxUnit * 0.5), snap(ty0 - slamH * 0.82), pxUnit, Math.round(slamH * 0.78));
          // Jagged dark ground fissure + flying embers!
          ctx.fillStyle = '#1c0a0e';
          for (let c = 0; c < 4; c++) {
            const ang = baseAng + (c - 1.5) * 0.55;
            const cr = ts * (0.28 + t * 0.42);
            ctx.fillRect(snap(tx0 + Math.cos(ang) * cr), snap(ty0 + Math.sin(ang) * cr * 0.58), pxUnit * 2, pxUnit * 2);
          }
          for (let k = 0; k < 5; k++) {
            const ang = baseAng + (k - 2) * 0.42;
            const d = ts * (0.18 + t * 0.72);
            const lift = Math.sin(t * Math.PI) * ts * 0.42;
            ctx.fillStyle = k % 2 === 0 ? '#fb923c' : '#dc2626';
            ctx.fillRect(snap(tx0 + Math.cos(ang) * d), snap(ty0 + Math.sin(ang) * d - lift), pxUnit * 2, pxUnit * 2);
          }
        } else if (ak === 'lance_flurry') {
          // Spammable Skill (0 MP): Rapid twin razor-bright sky-steel spear-jab muzzle streaks!
          const mx = Math.round(cx + Math.cos(baseAng) * ts * 0.38);
          const my = Math.round(cy + Math.sin(baseAng) * ts * 0.38);
          ctx.globalAlpha = (1 - t * 0.88) * 0.98;
          ctx.fillStyle = '#93c5fd';
          ctx.fillRect(mx - pxUnit * 3, my - pxUnit, pxUnit * 6, pxUnit * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(mx - pxUnit, my - pxUnit * 2, pxUnit * 2, pxUnit * 4);
        } else if (ak === 'crushing_breaker') {
          // Spammable Skill (4 MP): Blazing orange-gold overhead ground-shattering slam arc!
          const breakHead = baseAng + handDir * (0.36 + t * 0.48);
          const breakTail = baseAng - handDir * (1.72 - t * 0.98);
          ctx.globalAlpha = (1 - t * 0.86) * 0.98;
          drawPixelSlashArc(ctx, cx, cy - ts * 0.12, arcR * 1.18, Math.max(pxUnit * 3, ts * 0.4 * (1 - t * 0.5)), breakTail, breakHead, '#fb923c', '#ffffff', pxUnit, 'rgba(60,24,8,0.48)');
        } else if (ak === 'poke') {
          // Stepped pixel-art piercing lance burst shooting straight off the extended sword tip!
          const easeOut = 1 - Math.pow(1 - Math.min(1, t * 2.1), 2);
          const reach = (fx.radius ?? 1.7) * ts * (0.4 + easeOut * 0.65);
          const startD = ts * (0.14 + t * 0.3);
          const cos = Math.cos(baseAng);
          const sin = Math.sin(baseAng);
          const perpX = -sin;
          const perpY = cos;
          const snap = (v: number) => Math.round(v / pxUnit) * pxUnit;
          ctx.globalAlpha = (1 - t * 0.9) * 0.96;
          const segs = Math.max(6, Math.ceil((reach - startD) / pxUnit));
          for (let s = 0; s <= segs; s++) {
            const u = s / segs;
            const d = startD + (reach - startD) * u;
            const widthPx = Math.max(1, Math.round(Math.sin(Math.pow(u, 0.65) * Math.PI) * 3.5 * (1 - t * 0.7)));
            const bx = cx + cos * d;
            const by = cy + sin * d;
            ctx.fillStyle = fx.color;
            for (let w = -widthPx; w <= widthPx; w++) {
              ctx.fillRect(snap(bx + perpX * w * pxUnit), snap(by + perpY * w * pxUnit), pxUnit, pxUnit);
            }
            // Razor-bright white core needle
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(snap(bx), snap(by), pxUnit, pxUnit);
          }
          // Blazing pixel cross-star popping right at impact tip!
          const tipX = snap(cx + cos * reach);
          const tipY = snap(cy + sin * reach);
          const sparkS = Math.max(pxUnit * 2, Math.round(ts * (0.16 + (1 - t) * 0.18)));
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(tipX - sparkS, tipY, sparkS * 2 + pxUnit, pxUnit);
          ctx.fillRect(tipX, tipY - sparkS, pxUnit, sparkS * 2 + pxUnit);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(tipX - pxUnit, tipY - pxUnit, pxUnit * 3, pxUnit * 3);
        } else if (ak === 'cleave' || ak === 'bash_spin') {
          // Knight Lv.14 Radiant Cleave: TRUE 135° frontal crescent sweep (Whirl mutator unlocks 360° spin; Bloodletter draws frontal X-cross slashes!)
          const isWhirlMut = fx.mutatorId === 'kn_mut_cleave_whirl' || fx.hitShape === 'circle' || ak === 'bash_spin';
          const isBloodMut = fx.mutatorId === 'kn_mut_cleave_leech';
          const bodyCol = isBloodMut ? '#dc2626' : fx.color;
          const innerCol = isBloodMut ? '#facc15' : '#fef08a';
          if (isWhirlMut) {
            const spinR = (fx.radius ?? 2.9) * ts * 0.62;
            const headAng = baseAng + handDir * (t * Math.PI * 3.2);
            const tailAng = headAng - handDir * Math.PI * 1.45 * (1 - t * 0.35);
            const thick = Math.max(pxUnit * 2, ts * 0.32 * (1 - t * 0.55));
            ctx.globalAlpha = (1 - t * 0.85) * 0.96;
            drawPixelSlashArc(ctx, cx, cy, spinR, thick, tailAng, headAng, bodyCol, '#ffffff', pxUnit, 'rgba(28,20,15,0.45)');
            ctx.globalAlpha = (1 - t * 0.88) * 0.78;
            drawPixelSlashArc(ctx, cx, cy, spinR * 0.72, Math.max(pxUnit, thick * 0.52), tailAng + handDir * 0.4, headAng - handDir * 0.16, innerCol, '#ffffff', pxUnit);
            drawPixelSlashArc(ctx, cx, cy, spinR * 1.12, Math.max(pxUnit, thick * 0.4), headAng - handDir * Math.PI * 0.95, headAng + handDir * 0.3, '#fde68a', '#ffffff', pxUnit);
            const sx = Math.round(cx + Math.cos(headAng) * spinR);
            const sy = Math.round(cy + Math.sin(headAng) * spinR);
            ctx.globalAlpha = 1 - t * 0.8;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(sx - pxUnit * 2, sy, pxUnit * 5, pxUnit);
            ctx.fillRect(sx, sy - pxUnit * 2, pxUnit, pxUnit * 5);
          } else {
            // Strictly directional 135° frontal cone sweep (never wraps behind the Knight!)
            const coneHalf = (((fx.coneAngleDeg ?? 135) * 0.5) * Math.PI) / 180;
            const reachR = (fx.radius ?? 2.9) * ts * (0.76 + Math.min(1, t * 2.2) * 0.18);
            const whip = 1 - Math.pow(1 - Math.min(1, t * 1.85), 2.3);
            const startA = baseAng - handDir * coneHalf;
            const headAng = startA + handDir * (coneHalf * 2 * whip);
            const tailAng = startA + handDir * (coneHalf * 2 * Math.max(0, t * 1.15 - 0.32));
            const thick = Math.max(pxUnit * 2, ts * 0.38 * (1 - t * 0.52));
            ctx.globalAlpha = (1 - t * 0.86) * 0.98;
            drawPixelSlashArc(ctx, cx, cy, reachR, thick, tailAng, headAng, bodyCol, '#ffffff', pxUnit, 'rgba(28,20,15,0.48)');
            ctx.globalAlpha = (1 - t * 0.88) * 0.84;
            drawPixelSlashArc(ctx, cx, cy, reachR * 0.72, Math.max(pxUnit, thick * 0.52), tailAng, headAng, innerCol, '#ffffff', pxUnit);
            if (isBloodMut) {
              // Counter-sweeping crimson blade forming a crisp frontal X-slash inside the cone!
              const revStart = baseAng + handDir * coneHalf;
              const revHead = revStart - handDir * (coneHalf * 2 * whip);
              const revTail = revStart - handDir * (coneHalf * 2 * Math.max(0, t * 1.15 - 0.35));
              drawPixelSlashArc(ctx, cx, cy, reachR * 0.88, Math.max(pxUnit * 2, thick * 0.65), revTail, revHead, '#f43f5e', '#fecdd3', pxUnit);
            }
            const sx = Math.round(cx + Math.cos(headAng) * reachR);
            const sy = Math.round(cy + Math.sin(headAng) * reachR);
            ctx.globalAlpha = 1 - t * 0.8;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(sx - pxUnit * 2, sy, pxUnit * 5, pxUnit);
            ctx.fillRect(sx, sy - pxUnit * 2, pxUnit, pxUnit * 5);
          }
        } else if (ak === 'aegis_strike') {
          // Knight Lv.10 Aegis Strike: crisp shield-muzzle golden spear flash (launches the straight corridor beam!)
          const isCleaver = fx.mutatorId === 'kn_mut_wave_pierce';
          const isSolar = fx.mutatorId === 'kn_mut_wave_nova';
          const flashCol = isSolar ? '#fb923c' : isCleaver ? '#e0f2fe' : '#fde047';
          const mx = Math.round(cx + Math.cos(baseAng) * ts * 0.44);
          const my = Math.round(cy + Math.sin(baseAng) * ts * 0.44);
          const flashR = Math.round(ts * (0.28 + (1 - t) * 0.28));
          ctx.globalAlpha = (1 - t * 0.88) * 0.98;
          ctx.fillStyle = flashCol;
          ctx.fillRect(mx - flashR, my - pxUnit, flashR * 2, pxUnit * 2);
          ctx.fillRect(mx - pxUnit, my - flashR, pxUnit * 2, flashR * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(mx - pxUnit * 2, my - pxUnit * 2, pxUnit * 4, pxUnit * 4);
        } else if (ak === 'crimson_rend') {
          // Berserker Lv.34 Crimson Rend: brutal overhead two-handed axe-slam impact burst at wedge root (ZERO wave arc!)
          const isArtery = fx.mutatorId === 'bsk_mut_rend_artery';
          const isReave = fx.mutatorId === 'bsk_mut_rend_siphon';
          const rootX = Math.round(cx + Math.cos(baseAng) * ts * 0.65);
          const rootY = Math.round(cy + Math.sin(baseAng) * ts * 0.65);
          const colA = isReave ? '#e11d74' : isArtery ? '#ff2442' : '#dc2626';
          ctx.globalAlpha = (1 - t * 0.85) * 0.98;
          // Heavy vertical axe chop line slamming into the ground!
          const slamH = Math.round(ts * (1.15 - t * 0.55));
          ctx.fillStyle = '#1c0a0e';
          ctx.fillRect(rootX - pxUnit * 2, rootY - slamH, pxUnit * 5, slamH + pxUnit * 2);
          ctx.fillStyle = colA;
          ctx.fillRect(rootX - pxUnit, rootY - slamH + pxUnit, pxUnit * 3, slamH);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(rootX, rootY - Math.round(slamH * 0.8), pxUnit, Math.round(slamH * 0.72));
          // Flying dirt & magma slag clods erupting upward!
          for (let k = 0; k < 6; k++) {
            const spread = (k - 2.5) * 0.32;
            const ang = baseAng + spread;
            const d = ts * (0.2 + t * 0.85);
            const lift = Math.sin(t * Math.PI) * ts * 0.45;
            const gx = Math.round(rootX + Math.cos(ang) * d);
            const gy = Math.round(rootY + Math.sin(ang) * d - lift);
            ctx.fillStyle = k % 2 === 0 ? '#1c0a0e' : colA;
            ctx.fillRect(gx - pxUnit, gy - pxUnit, pxUnit * 2, pxUnit * 2);
          }
        } else if (ak === 'berserker_whirl') {
          // Berserker Lv.30 Whirlwind: MASSIVE counter-rotating jagged crimson & molten-orange sawblade hurricane!
          const isVortex = fx.mutatorId === 'bsk_mut_whirl_vortex';
          const isReaver = fx.mutatorId === 'bsk_mut_whirl_reave';
          const outerCol = isReaver ? '#be185d' : isVortex ? '#7f1d1d' : '#dc2626';
          const innerCol = isReaver ? '#f472b6' : '#fb923c';
          const spinR = (fx.radius ?? 2.6) * ts * (isVortex ? 0.64 : 0.58);
          const a1 = baseAng + handDir * (t * Math.PI * 3.6);
          const a2 = -a1 + Math.PI * 0.6;
          ctx.globalAlpha = (1 - t * 0.82) * 0.98;
          drawPixelSlashArc(ctx, cx, cy, spinR, Math.max(pxUnit * 3, ts * 0.42 * (1 - t * 0.48)), a1 - handDir * Math.PI * 1.5, a1, '#1c0a0e', outerCol, pxUnit);
          drawPixelSlashArc(ctx, cx, cy, spinR * 0.94, Math.max(pxUnit * 2, ts * 0.32 * (1 - t * 0.52)), a1 - handDir * Math.PI * 1.35, a1, outerCol, innerCol, pxUnit);
          drawPixelSlashArc(ctx, cx, cy, spinR * 0.68, Math.max(pxUnit * 2, ts * 0.24 * (1 - t * 0.55)), a2, a2 + Math.PI * 1.25, innerCol, '#ffffff', pxUnit);
          // Sawblade ember teeth spinning around the cyclone edge!
          for (let b = 0; b < 8; b++) {
            const ba = a1 + (b * Math.PI * 2) / 8;
            const bx = Math.round(cx + Math.cos(ba) * spinR);
            const by = Math.round(cy + Math.sin(ba) * spinR);
            ctx.fillStyle = b % 2 === 0 ? '#fde047' : outerCol;
            ctx.fillRect(bx - pxUnit, by - pxUnit, pxUnit * 2, pxUnit * 2);
          }
        } else if (ak === 'holy_smite') {
          // Paladin Lv.30 Holy Smite: downward cathedral judgment blade-arc!
          const isGrace = fx.mutatorId === 'pld_mut_smite_grace';
          const smiteHead = baseAng + handDir * (0.35 + t * 0.52);
          const smiteTail = baseAng - handDir * (1.75 - t * 0.95);
          ctx.globalAlpha = (1 - t * 0.86) * 0.98;
          drawPixelSlashArc(ctx, cx, cy - ts * 0.14, arcR * 1.22, Math.max(pxUnit * 3, ts * 0.42 * (1 - t * 0.5)), smiteTail, smiteHead, isGrace ? '#86efac' : '#facc15', '#ffffff', pxUnit, 'rgba(60,40,10,0.45)');
        } else if (ak === 'bonk') {
          // Heavy stepped pixel overhead smash crescent + chunky pixel cracks + 3 orbiting pixel stun-stars!
          const tx0 = (fx.toX + 0.5) * ts;
          const ty0 = (fx.toY + 0.58) * ts;
          const snap = (v: number) => Math.round(v / pxUnit) * pxUnit;
          ctx.globalAlpha = (1 - t * 0.92) * 0.96;
          const bonkHead = baseAng + handDir * (0.28 + t * 0.44);
          const bonkTail = baseAng - handDir * (1.6 - t * 0.95);
          drawPixelSlashArc(
            ctx,
            cx,
            cy - ts * 0.08,
            arcR * 1.08,
            Math.max(pxUnit * 2, ts * 0.36 * (1 - t * 0.55)),
            bonkTail,
            bonkHead,
            '#fde047',
            '#ffffff',
            pxUnit,
            'rgba(45,28,15,0.5)'
          );
          // Chunky stepped pixel ground cracks radiating from impact center
          ctx.fillStyle = '#3b2616';
          for (let c = 0; c < 6; c++) {
            const ang = (c / 6) * Math.PI * 2 + 0.25;
            const cr = ts * (0.26 + t * 0.36);
            const steps = Math.max(3, Math.ceil(cr / pxUnit));
            for (let s = 1; s <= steps; s++) {
              const d = (cr * s) / steps;
              ctx.fillRect(snap(tx0 + Math.cos(ang) * d), snap(ty0 + Math.sin(ang) * d * 0.52), pxUnit, pxUnit);
            }
          }
          // 3 orbiting golden pixel stun-stars above the bonked enemy!
          for (let s = 0; s < 3; s++) {
            const sang = t * Math.PI * 4 + (s * Math.PI * 2) / 3;
            const sx = snap(tx0 + Math.cos(sang) * ts * 0.4);
            const sy = snap(ty0 - ts * 0.48 + Math.sin(sang) * ts * 0.14 - t * 10);
            ctx.fillStyle = '#fde047';
            ctx.fillRect(sx - pxUnit, sy, pxUnit * 3, pxUnit);
            ctx.fillRect(sx, sy - pxUnit, pxUnit, pxUnit * 3);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(sx, sy, pxUnit, pxUnit);
          }
        } else if (ak === 'swipe_r') {
          // Hit 2: Crisp stepped pixel rising backhand smear (bottom -> top, bright steel-sky tint!)
          const whip = 1 - Math.pow(1 - Math.min(1, t * 1.9), 2.2);
          const headAng = baseAng - handDir * (-0.38 + whip * 1.54);
          const tailAng = baseAng + handDir * (1.08 - t * 1.18);
          const thick = Math.max(pxUnit, ts * 0.28 * (1 - t * 0.72));
          ctx.globalAlpha = (1 - t * 0.9) * 0.95;
          drawPixelSlashArc(ctx, cx, cy, arcR * 1.02, thick, tailAng, headAng, '#93c5fd', '#ffffff', pxUnit, 'rgba(28,20,15,0.35)');
          if (t < 0.5) {
            const sx = Math.round(cx + Math.cos(headAng) * arcR);
            const sy = Math.round(cy + Math.sin(headAng) * arcR);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(sx - pxUnit * 2, sy, pxUnit * 5, pxUnit);
            ctx.fillRect(sx, sy - pxUnit * 2, pxUnit, pxUnit * 5);
          }
        } else if (ak === 'swipe_l' || ak === 'bash') {
          // Hit 1: Crisp stepped pixel downward forehand smear (top -> bottom, warm steel-gold edge!)
          const whip = 1 - Math.pow(1 - Math.min(1, t * 1.9), 2.2);
          const headAng = baseAng + handDir * (-0.38 + whip * 1.54);
          const tailAng = baseAng - handDir * (1.12 - t * 1.2);
          const thick = Math.max(pxUnit, ts * (ak === 'bash' ? 0.34 : 0.28) * (1 - t * 0.72));
          ctx.globalAlpha = (1 - t * 0.9) * 0.96;
          drawPixelSlashArc(
            ctx,
            cx,
            cy,
            arcR * (ak === 'bash' ? 1.08 : 1.0),
            thick,
            tailAng,
            headAng,
            fx.color,
            '#ffffff',
            pxUnit,
            'rgba(28,20,15,0.35)'
          );
          if (t < 0.5) {
            const sx = Math.round(cx + Math.cos(headAng) * arcR);
            const sy = Math.round(cy + Math.sin(headAng) * arcR);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(sx - pxUnit * 2, sy, pxUnit * 5, pxUnit);
            ctx.fillRect(sx, sy - pxUnit * 2, pxUnit, pxUnit * 5);
          }
        } else {
          // Classic Lutik fallback slash
          const sweepStart = baseAng - 1.05 + t * 0.5;
          const sweepEnd = baseAng + 0.85 + t * 0.25;
          ctx.globalAlpha = (1 - t) * 0.95;
          ctx.strokeStyle = fx.color;
          ctx.lineWidth = Math.max(3, 8 * (1 - t));
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(cx, cy, arcR, sweepStart, sweepEnd);
          ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = Math.max(1.5, 3.2 * (1 - t));
          ctx.beginPath();
          ctx.arc(cx, cy, arcR * 0.96, sweepStart + 0.12, sweepEnd - 0.08);
          ctx.stroke();
        }
        ctx.restore();
      } else if (fx.kind === 'blink') {
        const fx0 = (fx.fromX + 0.5) * ts;
        const fy0 = (fx.fromY + 0.5) * ts;
        const tx0 = (fx.toX + 0.5) * ts;
        const ty0 = (fx.toY + 0.5) * ts;
        const isSurge = fx.mutatorId === 'wz_mut_blink_surge';
        const pxUnit = Math.max(2, Math.round(ts / 24));
        const riftCol = isSurge ? '#c084fc' : '#38bdf8';
        const riftHi = isSurge ? '#f5d0fe' : '#e0f2fe';
        ctx.save();
        ctx.globalAlpha = (1 - t * 0.88) * 0.96;

        // 1. Stepped starlight warp lightning ribbon connecting departure -> arrival
        const dx = tx0 - fx0;
        const dy = ty0 - fy0;
        const len = Math.max(1, Math.hypot(dx, dy));
        const nx = -dy / len;
        const ny = dx / len;
        ctx.strokeStyle = riftCol;
        ctx.lineWidth = Math.max(2, 4.2 * (1 - t * 0.6));
        ctx.beginPath();
        ctx.moveTo(fx0, fy0);
        const segs = 6;
        for (let s = 1; s < segs; s++) {
          const u = s / segs;
          const zig = (s % 2 === 0 ? -1 : 1) * (5 * (1 - t * 0.5));
          ctx.lineTo(fx0 + dx * u + nx * zig, fy0 + dy * u + ny * zig);
        }
        ctx.lineTo(tx0, ty0);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6 * (1 - t * 0.4);
        ctx.stroke();

        // Twinkling stardust motes left floating along the warp ribbon
        for (let m = 1; m < 6; m++) {
          const u = m / 6;
          const mx = Math.round(fx0 + dx * u + nx * ((m % 2 === 0 ? 1 : -1) * (4 + t * 8)));
          const my = Math.round(fy0 + dy * u + ny * ((m % 2 === 0 ? 1 : -1) * (4 + t * 8)) - t * 8);
          ctx.fillStyle = m % 2 === 0 ? '#ffffff' : riftHi;
          ctx.fillRect(mx - pxUnit, my - pxUnit, pxUnit * 2, pxUnit * 2);
        }

        // 2. Collapsing 6-point departure star-rift at origin
        const depR = ts * Math.max(0.08, 0.58 * (1 - t * 0.85));
        ctx.save();
        ctx.translate(fx0, fy0);
        ctx.rotate(-t * 2.2);
        ctx.beginPath();
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI) / 6;
          const rr = i % 2 === 0 ? depR : depR * 0.42;
          const vx = Math.cos(a) * rr;
          const vy = Math.sin(a) * rr * 0.8;
          if (i === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.fillStyle = isSurge ? 'rgba(192, 132, 252, 0.28)' : 'rgba(56, 189, 248, 0.26)';
        ctx.fill();
        ctx.strokeStyle = riftCol;
        ctx.lineWidth = 2.0;
        ctx.stroke();
        ctx.restore();

        // 3. Expanding crystalline diamond arrival portal + 4-point astral flash at destination
        const arrR = ts * (0.24 + t * 0.56);
        ctx.save();
        ctx.translate(tx0, ty0);
        ctx.rotate(t * 0.9);
        ctx.beginPath();
        ctx.moveTo(0, -arrR * 0.85);
        ctx.lineTo(arrR, 0);
        ctx.lineTo(0, arrR * 0.85);
        ctx.lineTo(-arrR, 0);
        ctx.closePath();
        ctx.fillStyle = isSurge ? 'rgba(192, 132, 252, 0.22)' : 'rgba(125, 211, 252, 0.22)';
        ctx.fill();
        ctx.strokeStyle = riftHi;
        ctx.lineWidth = 2.4;
        ctx.stroke();
        // Crisp 4-point cosmic flash star inside arrival portal
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          const rr = i % 2 === 0 ? arrR * 0.72 : arrR * 0.18;
          const vx = Math.cos(a) * rr;
          const vy = Math.sin(a) * rr * 0.82;
          if (i === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.restore();

        ctx.restore();
        if (fx.text) {
          this.drawFloatingText(ctx, fx.text, tx0, ty0 - 16 - t * 22, riftHi, 1 - t, 14);
        }
      } else if (fx.kind === 'block' || fx.kind === 'dodge') {
        const cx = (fx.toX + 0.5) * ts;
        const cy = (fx.toY + 0.5) * ts;
        const isParry = fx.kind === 'block' && fx.text === 'PARRY!';
        const isGuardCast = fx.kind === 'block' && fx.spellId === 'knight_shield_block';
        const isTauntChain = fx.kind === 'block' && fx.spellId === 'knight_mystic_taunt';
        ctx.save();
        if (isTauntChain) {
          // Knight Mystic Taunt: glowing amber provoke tether chain snapping from Knight's shield to provoked enemy!
          const sx = (fx.fromX + 0.5) * ts;
          const sy = (fx.fromY + 0.45) * ts;
          const isShock = fx.mutatorId === 'kn_mut_taunt_shock';
          const isBulwark = fx.mutatorId === 'kn_mut_taunt_bulwark';
          const chainCol = isShock ? '#ef4444' : isBulwark ? '#60a5fa' : '#f59e0b';
          const linkCount = Math.max(4, Math.min(12, Math.ceil(Math.hypot(cx - sx, cy - sy) / (ts * 0.4))));
          ctx.globalAlpha = (1 - t * 0.85) * 0.96;
          ctx.strokeStyle = chainCol;
          ctx.lineWidth = 2.6 * (1 - t * 0.45);
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(cx, cy);
          ctx.stroke();
          ctx.setLineDash([]);
          for (let l = 1; l < linkCount; l++) {
            const u = l / linkCount;
            const lx = Math.round(sx + (cx - sx) * u);
            const ly = Math.round(sy + (cy - sy) * u);
            ctx.fillStyle = l % 2 === 0 ? '#fef08a' : chainCol;
            ctx.fillRect(lx - 3, ly - 3, 6, 6);
          }
          // Angry diamond taunt clamp over the provoked monster!
          const cr = 7 * (1 - t * 0.35);
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.moveTo(cx, cy - cr);
          ctx.lineTo(cx + cr, cy);
          ctx.lineTo(cx, cy + cr);
          ctx.lineTo(cx - cr, cy);
          ctx.closePath();
          ctx.fill();
        } else if (isParry) {
          const pxUnit = Math.max(2, Math.round(ts / 16));
          ctx.globalAlpha = (1 - t) * 0.96;
          drawPixelRing(ctx, cx, cy, ts * (0.28 + t * 0.62), '#facc15', pxUnit, 0.78, 2);
          drawPixelRing(ctx, cx, cy, ts * (0.18 + t * 0.4), '#ffffff', pxUnit, 0.78, 1);
        } else if (isGuardCast) {
          // Directional forward shield-brace chevron wave (matches 3-panel tower-shield wall — NO bubble!)
          const isRiposte = fx.mutatorId === 'kn_mut_block_riposte';
          const isWard = fx.mutatorId === 'kn_mut_block_ward';
          const braceAng = fx.angle ?? 0;
          const dist = ts * (0.45 + t * 0.55);
          const halfSpan = ts * (0.5 + t * 0.32);
          ctx.globalAlpha = (1 - t) * 0.96;
          ctx.translate(cx, cy);
          ctx.rotate(braceAng);
          ctx.strokeStyle = isWard ? '#86efac' : isRiposte ? '#facc15' : '#6bb8ff';
          ctx.lineWidth = 3.5 * (1 - t * 0.5) + 1.2;
          ctx.beginPath();
          ctx.moveTo(dist - ts * 0.24, -halfSpan);
          ctx.lineTo(dist + 4, -halfSpan * 0.45);
          ctx.lineTo(dist + 4, halfSpan * 0.45);
          ctx.lineTo(dist - ts * 0.24, halfSpan);
          ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(dist - ts * 0.14, -halfSpan * 0.75);
          ctx.lineTo(dist + 7, 0);
          ctx.lineTo(dist - ts * 0.14, halfSpan * 0.75);
          ctx.stroke();
        } else {
          ctx.globalAlpha = (1 - t) * 0.85;
          ctx.strokeStyle = fx.color;
          ctx.lineWidth = 3 * (1 - t) + 1;
          ctx.beginPath();
          ctx.arc(cx, cy, ts * (0.28 + t * 0.42), 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        if (fx.text) {
          this.drawFloatingText(
            ctx,
            fx.text,
            cx,
            cy - (isParry ? 18 : 14) - t * 28,
            fx.color,
            1 - t * 0.85,
            isParry ? 16 : 14
          );
        }
      } else if (fx.kind === 'projectile') {
        const x = (fx.fromX + (fx.toX - fx.fromX) * t + 0.5) * ts;
        const y = (fx.fromY + (fx.toY - fx.fromY) * t + 0.5) * ts;
        ctx.fillStyle = fx.color;
        ctx.beginPath();
        ctx.arc(x, y, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(x, y, 2.3, 0, Math.PI * 2);
        ctx.fill();
      } else if (fx.kind === 'aoe') {
        const sx0 = (fx.fromX + 0.5) * ts;
        const sy0 = (fx.fromY + 0.5) * ts;
        const cx = (fx.toX + 0.5) * ts;
        const cy = (fx.toY + 0.5) * ts;
        const maxR = ((fx.radius ?? 2) + 0.35) * ts;
        const pxUnit = Math.max(2, Math.round(ts / 24));
        const snap = (v: number) => Math.round(v / pxUnit) * pxUnit;
        const useClassicFx =
          this.self?.combatFeel?.mode === 'classic' && fx.sourcePlayerId === this.self?.id;
        const ak = useClassicFx ? undefined : fx.actionKind;
        const spId = fx.spellId;
        const mutId = fx.mutatorId;
        const angBase = fx.angle ?? Math.atan2(fx.toY - fx.fromY, fx.toX - fx.fromX);

        ctx.save();
        if (spId === 'knight_lance_flurry' || ak === 'lance_flurry') {
          // SPAMMABLE SKILL (0 MP): FLURRY — rapid razor-bright sky-steel triple spear-jab darts in a straight line!
          const beamLen = (fx.lineLength ?? fx.radius ?? 2.9) * ts;
          const beamHalfW = ((fx.lineWidth ?? 0.95) * 0.5) * ts;
          const extend = Math.min(1, t * 4.8);
          const curLen = beamLen * extend;
          ctx.translate(sx0, sy0);
          ctx.rotate(angBase);
          ctx.globalAlpha = (1 - t * 0.88) * 0.98;
          // 3 staggered piercing steel needle darts flashing forward!
          const offsets = [
            { y: 0, start: 0.16, len: 1.0, w: 3.4, col: '#ffffff', rim: '#60a5fa' },
            { y: -beamHalfW * 0.52, start: 0.24, len: 0.84, w: 2.2, col: '#e0f2fe', rim: '#38bdf8' },
            { y: beamHalfW * 0.52, start: 0.28, len: 0.78, w: 2.2, col: '#e0f2fe', rim: '#38bdf8' }
          ];
          for (const d of offsets) {
            const x0 = ts * d.start + curLen * 0.12 * t;
            const x1 = Math.max(x0 + 8, curLen * d.len);
            ctx.strokeStyle = d.rim;
            ctx.lineWidth = d.w + 2.2;
            ctx.beginPath();
            ctx.moveTo(x0, d.y);
            ctx.lineTo(x1, d.y);
            ctx.stroke();
            ctx.strokeStyle = d.col;
            ctx.lineWidth = d.w * 0.65;
            ctx.beginPath();
            ctx.moveTo(x0 + 3, d.y);
            ctx.lineTo(x1, d.y);
            ctx.stroke();
            // Sharp pixel arrowhead tip!
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(x1 + 8, d.y);
            ctx.lineTo(x1 - 3, d.y - 4.5);
            ctx.lineTo(x1 - 3, d.y + 4.5);
            ctx.closePath();
            ctx.fill();
          }
        } else if (spId === 'knight_crushing_breaker' || ak === 'crushing_breaker') {
          // SPAMMABLE SKILL (4 MP): BREAKER — heavy blazing 105° frontal earth-shattering cone + 3 jagged obsidian floor cracks!
          const reachPx = (fx.radius ?? 2.7) * ts * (0.45 + 0.55 * Math.min(1, t * 2.5));
          const halfSpread = (((fx.coneAngleDeg ?? 105) * 0.5) * Math.PI) / 180;
          ctx.translate(sx0, sy0);
          ctx.rotate(angBase);
          ctx.globalAlpha = (1 - t * 0.85) * 0.98;
          // Fiery molten 105° frontal shock cone wash
          ctx.beginPath();
          ctx.moveTo(ts * 0.12, 0);
          ctx.arc(0, 0, reachPx, -halfSpread, halfSpread);
          ctx.closePath();
          ctx.fillStyle = 'rgba(251, 146, 60, 0.3)';
          ctx.fill();
          ctx.strokeStyle = '#fb923c';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.arc(0, 0, reachPx, -halfSpread, halfSpread);
          ctx.stroke();
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(0, 0, reachPx * 0.78, -halfSpread * 0.88, halfSpread * 0.88);
          ctx.stroke();
          // 3 heavy dark-obsidian earth-shatter cracks splitting straight through the cone!
          for (const mult of [-0.62, 0, 0.62]) {
            const ca = mult * halfSpread;
            const cLen = reachPx * (mult === 0 ? 1.02 : 0.9);
            ctx.strokeStyle = '#29150b';
            ctx.lineWidth = 5.2 * (1 - t * 0.45);
            ctx.beginPath();
            ctx.moveTo(ts * 0.22, 0);
            ctx.lineTo(Math.cos(ca) * cLen * 0.52 - Math.sin(ca) * 5, Math.sin(ca) * cLen * 0.52 + Math.cos(ca) * 5);
            ctx.lineTo(Math.cos(ca) * cLen, Math.sin(ca) * cLen);
            ctx.stroke();
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 2.0 * (1 - t * 0.45);
            ctx.stroke();
          }
        } else if (spId === 'knight_aegis_strike' && fx.hitShape === 'line') {
          // 1. KNIGHT AEGIS STRIKE: INSTANT PIERCING STRAIGHT GOLDEN SPEAR-BEAM CORRIDOR (ZERO wave, ZERO circle!)
          const isCleaver = mutId === 'kn_mut_wave_pierce';
          const isSolar = mutId === 'kn_mut_wave_nova';
          const beamLen = (fx.lineLength ?? fx.radius ?? 5.8) * ts;
          const beamHalfW = ((fx.lineWidth ?? 1.15) * 0.5) * ts;
          const extend = Math.min(1, t * 4.2);
          const curLen = beamLen * extend;
          const shrink = Math.max(0.18, 1 - t * 0.72);
          const hw = beamHalfW * shrink;
          const tipHead = Math.min(ts * 0.55, hw * 1.35);
          const outerCol = isSolar ? '#f97316' : isCleaver ? '#bae6fd' : '#d97706';
          const midCol = isSolar ? '#fde047' : isCleaver ? '#fef08a' : '#facc15';

          ctx.translate(sx0, sy0);
          ctx.rotate(angBase);
          ctx.globalAlpha = (1 - t * 0.85) * 0.98;

          // Glowing spear-corridor silhouette with sharp arrowhead tip!
          ctx.beginPath();
          ctx.moveTo(ts * 0.18, -hw);
          ctx.lineTo(Math.max(ts * 0.25, curLen - tipHead), -hw);
          ctx.lineTo(curLen, 0);
          ctx.lineTo(Math.max(ts * 0.25, curLen - tipHead), hw);
          ctx.lineTo(ts * 0.18, hw);
          ctx.closePath();
          ctx.fillStyle = `${outerCol}55`;
          ctx.fill();
          ctx.strokeStyle = midCol;
          ctx.lineWidth = 2.6;
          ctx.stroke();

          if (isCleaver) {
            // Cleaver mutator: twin parallel platinum-gold lance rails + diamond cross-braces!
            for (const railY of [-hw * 0.48, hw * 0.48]) {
              ctx.fillStyle = '#e0f2fe';
              ctx.fillRect(ts * 0.2, railY - pxUnit * 1.4, Math.max(4, curLen - tipHead * 0.65), pxUnit * 2.8);
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(ts * 0.22, railY - pxUnit * 0.5, Math.max(4, curLen - tipHead * 0.65), pxUnit);
            }
          } else {
            // Blazing golden core lance + razor-white piercing spine!
            ctx.fillStyle = midCol;
            ctx.fillRect(ts * 0.2, -hw * 0.42, Math.max(4, curLen - tipHead * 0.75), hw * 0.84);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(ts * 0.22, -Math.max(2, hw * 0.18), Math.max(4, curLen - tipHead * 0.35), Math.max(4, hw * 0.36));
          }

          // Speeding golden light motes zipping down the spear corridor!
          for (let k = 0; k < 6; k++) {
            const u = ((k / 6) + t * 1.4) % 1;
            const lx = ts * 0.3 + u * Math.max(8, curLen - ts * 0.4);
            const ly = ((k % 3) - 1) * hw * 0.58;
            ctx.fillStyle = k % 2 === 0 ? '#ffffff' : '#fef08a';
            ctx.fillRect(Math.round(lx - pxUnit * 2), Math.round(ly - pxUnit * 0.5), pxUnit * 5, pxUnit);
          }
        } else if (spId === 'knight_aegis_strike' && mutId === 'kn_mut_wave_nova') {
          // Aegis Strike Solar far-tip detonation: SHARP 8-POINT SOLAR DIAMOND STARBURST (NOT a plain circle!)
          const curR = (fx.radius ?? 2.1) * ts * (0.28 + 0.72 * Math.min(1, t * 2.2));
          ctx.globalAlpha = (1 - t) * 0.98;
          ctx.translate(cx, cy);
          ctx.rotate(t * 0.6);
          ctx.beginPath();
          for (let i = 0; i < 16; i++) {
            const a = (i * Math.PI) / 8;
            const rr = i % 2 === 0 ? curR : curR * 0.38;
            const vx = Math.cos(a) * rr;
            const vy = Math.sin(a) * rr;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fillStyle = 'rgba(251, 146, 60, 0.38)';
          ctx.fill();
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 2.6;
          ctx.stroke();
          // White hot inner 4-point diamond star
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4;
            const rr = i % 2 === 0 ? curR * 0.62 : curR * 0.2;
            const vx = Math.cos(a) * rr;
            const vy = Math.sin(a) * rr;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fillStyle = '#ffffff';
          ctx.fill();
        } else if (spId === 'berserker_crimson_rend' || ak === 'crimson_rend') {
          // 2. BERSERKER CRIMSON REND: EARTH-SPLITTING JAGGED V-WEDGE FISSURE + ERUPTING SPIKES (ZERO projectile, ZERO circle!)
          const isArtery = mutId === 'bsk_mut_rend_artery';
          const isReave = mutId === 'bsk_mut_rend_siphon';
          const reachPx = (fx.radius ?? 4.5) * ts;
          const halfSpread = (((fx.coneAngleDeg ?? 76) * 0.5) * Math.PI) / 180;
          const burst = Math.min(1, t * 3.2);
          const colOuter = isReave ? '#be185d' : isArtery ? '#ff1e3c' : '#b91c1c';
          const colHot = isReave ? '#f472b6' : '#fb923c';

          ctx.translate(sx0, sy0);
          ctx.rotate(angBase);
          ctx.globalAlpha = (1 - t * 0.85) * 0.98;

          // Scorched jagged earth-wedge floor wash (sawtooth far edge!)
          ctx.beginPath();
          ctx.moveTo(ts * 0.15, 0);
          const teeth = 9;
          for (let i = 0; i <= teeth; i++) {
            const a = -halfSpread + (i / teeth) * halfSpread * 2;
            const jag = i % 2 === 0 ? 1 : 0.84;
            ctx.lineTo(Math.cos(a) * reachPx * burst * jag, Math.sin(a) * reachPx * burst * jag);
          }
          ctx.closePath();
          ctx.fillStyle = isReave ? 'rgba(190, 24, 93, 0.24)' : 'rgba(153, 27, 27, 0.26)';
          ctx.fill();

          // 3 (or 5 for Artery!) jagged obsidian-and-lava floor cracks zigzagging radially forward!
          const crackAngles = isArtery ? [-0.88, -0.45, 0, 0.45, 0.88] : [-0.66, 0, 0.66];
          for (let ci = 0; ci < crackAngles.length; ci++) {
            const fa = crackAngles[ci] * halfSpread;
            const cLen = reachPx * burst * (ci === Math.floor(crackAngles.length / 2) ? 1.02 : 0.92);
            const pts: Array<{ x: number; y: number }> = [{ x: Math.cos(fa) * ts * 0.2, y: Math.sin(fa) * ts * 0.2 }];
            const segs = 5;
            for (let s = 1; s <= segs; s++) {
              const dist = ts * 0.25 + (cLen - ts * 0.25) * (s / segs);
              const zig = (s % 2 === 0 ? -1 : 1) * (6 + (ci % 2) * 3);
              pts.push({
                x: Math.cos(fa) * dist - Math.sin(fa) * zig,
                y: Math.sin(fa) * dist + Math.cos(fa) * zig
              });
            }
            // Dark obsidian crater crack
            ctx.strokeStyle = '#1c0a0e';
            ctx.lineWidth = 6.5 * (1 - t * 0.45);
            ctx.lineJoin = 'miter';
            ctx.beginPath();
            pts.forEach((p0, idx) => (idx === 0 ? ctx.moveTo(p0.x, p0.y) : ctx.lineTo(p0.x, p0.y)));
            ctx.stroke();
            // Glowing magma-blood fissure core
            ctx.strokeStyle = colOuter;
            ctx.lineWidth = 3.6 * (1 - t * 0.45);
            ctx.stroke();
            ctx.strokeStyle = colHot;
            ctx.lineWidth = 1.6;
            ctx.stroke();

            // Erupting jagged crimson-obsidian rock spikes bursting straight out along each fissure!
            for (let s = 1; s <= segs; s++) {
              const p0 = pts[s];
              const spH = Math.max(4, ts * (0.28 + (s % 2) * 0.18) * Math.sin(Math.min(1, t * 1.35) * Math.PI));
              ctx.fillStyle = '#1c0a0e';
              ctx.beginPath();
              ctx.moveTo(p0.x - 5, p0.y + 2);
              ctx.lineTo(p0.x, p0.y - spH);
              ctx.lineTo(p0.x + 5, p0.y + 2);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = s % 2 === 0 ? colHot : colOuter;
              ctx.beginPath();
              ctx.moveTo(p0.x - 2.5, p0.y + 1);
              ctx.lineTo(p0.x, p0.y - spH * 0.78);
              ctx.lineTo(p0.x + 2.5, p0.y + 1);
              ctx.closePath();
              ctx.fill();
            }
          }

          if (isReave) {
            // Reave mutator: giant glowing crimson-violet X-scythe cross across the wedge + inward siphon blood orbs!
            const xDist = reachPx * 0.56;
            const xSpan = reachPx * 0.34;
            ctx.strokeStyle = '#f472b6';
            ctx.lineWidth = 4.2 * (1 - t * 0.5);
            ctx.beginPath();
            ctx.moveTo(xDist - xSpan, -xSpan);
            ctx.lineTo(xDist + xSpan, xSpan);
            ctx.moveTo(xDist - xSpan, xSpan);
            ctx.lineTo(xDist + xSpan, -xSpan);
            ctx.stroke();
            for (let b = 0; b < 6; b++) {
              const ba = ((b / 5) - 0.5) * halfSpread * 1.7;
              const bd = reachPx * (0.95 - t * 0.85);
              ctx.fillStyle = b % 2 === 0 ? '#f472b6' : '#ffffff';
              ctx.fillRect(Math.round(Math.cos(ba) * bd - 3), Math.round(Math.sin(ba) * bd - 3), 6, 6);
            }
          }
        } else if (spId === 'paladin_holy_smite' || ak === 'holy_smite') {
          // 5. PALADIN HOLY SMITE: SKY-PIERCING PILLAR CRASHING INTO A GIANT BURNING CATHEDRAL CROSS (+) — ZERO CIRCLE!
          const isPillar = mutId === 'pld_mut_smite_pillar';
          const isGrace = mutId === 'pld_mut_smite_grace';
          const armLen = (fx.radius ?? 3.1) * ts * (0.35 + 0.65 * Math.min(1, t * 2.4));
          const halfArmW = ((fx.crossArmWidth ?? 1.35) * 0.5) * ts * (1 - t * 0.32);

          // Towering cathedral sky beam dropping straight from the heavens onto the cross center!
          const beamW = snap(ts * (isPillar ? 1.85 : 1.15) * (1 - t * 0.42));
          ctx.globalAlpha = (1 - t) * 0.62;
          ctx.fillStyle = isGrace ? '#86efac' : '#facc15';
          ctx.fillRect(snap(cx - beamW / 2), snap(cy - ts * 6.5), beamW, snap(ts * 6.75));
          ctx.globalAlpha = (1 - t) * 0.85;
          const midW = Math.max(pxUnit * 3, snap(beamW * 0.56));
          ctx.fillStyle = '#fef9c3';
          ctx.fillRect(snap(cx - midW / 2), snap(cy - ts * 6.5), midW, snap(ts * 6.75));
          const coreW = Math.max(pxUnit * 2, snap(beamW * 0.28));
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(snap(cx - coreW / 2), snap(cy - ts * 6.5), coreW, snap(ts * 6.75));
          if (isPillar) {
            for (const side of [-1, 1]) {
              const sx = snap(cx + side * ts * 1.05);
              ctx.globalAlpha = (1 - t) * 0.5;
              ctx.fillStyle = '#fde047';
              ctx.fillRect(sx - pxUnit * 3, snap(cy - ts * 5.2), pxUnit * 6, snap(ts * 5.4));
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(sx - pxUnit, snap(cy - ts * 5.2), pxUnit * 2, snap(ts * 5.4));
            }
          }

          // Giant burning world-aligned Cathedral Cross (+) stamped onto the floor matching exact hitbox!
          ctx.globalAlpha = (1 - t * 0.86) * 0.98;
          ctx.beginPath();
          ctx.moveTo(cx - halfArmW, cy - armLen);
          ctx.lineTo(cx + halfArmW, cy - armLen);
          ctx.lineTo(cx + halfArmW, cy - halfArmW);
          ctx.lineTo(cx + armLen, cy - halfArmW);
          ctx.lineTo(cx + armLen, cy + halfArmW);
          ctx.lineTo(cx + halfArmW, cy + halfArmW);
          ctx.lineTo(cx + halfArmW, cy + armLen);
          ctx.lineTo(cx - halfArmW, cy + armLen);
          ctx.lineTo(cx - halfArmW, cy + halfArmW);
          ctx.lineTo(cx - armLen, cy + halfArmW);
          ctx.lineTo(cx - armLen, cy - halfArmW);
          ctx.lineTo(cx - halfArmW, cy - halfArmW);
          ctx.closePath();
          ctx.fillStyle = isGrace ? 'rgba(134, 239, 172, 0.36)' : 'rgba(250, 204, 21, 0.38)';
          ctx.fill();
          ctx.strokeStyle = isGrace ? '#4ade80' : '#facc15';
          ctx.lineWidth = 3.2;
          ctx.stroke();

          // Blazing white-gold inner cross spine along N/S and E/W arms!
          const spineW = Math.max(4, halfArmW * 0.42);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(snap(cx - spineW / 2), snap(cy - armLen * 0.94), snap(spineW), snap(armLen * 1.88));
          ctx.fillRect(snap(cx - armLen * 0.94), snap(cy - spineW / 2), snap(armLen * 1.88), snap(spineW));

          if (isGrace) {
            // Grace mutator: soaring emerald-gold cross-motes rising along all 4 arms!
            for (let o = 0; o < 8; o++) {
              const armAng = (o % 4) * (Math.PI / 2);
              const d = armLen * (0.42 + (Math.floor(o / 4) * 0.42));
              const ox = snap(cx + Math.cos(armAng) * d);
              const oy = snap(cy + Math.sin(armAng) * d - t * ts * 1.1);
              ctx.fillStyle = o % 2 === 0 ? '#4ade80' : '#fef08a';
              ctx.fillRect(ox - pxUnit * 2, oy, pxUnit * 4, pxUnit);
              ctx.fillRect(ox, oy - pxUnit * 2, pxUnit, pxUnit * 4);
            }
          }
        } else if (spId === 'paladin_divine_aegis' || ak === 'divine_sanctuary') {
          // 11. PALADIN DIVINE SANCTUARY: SHARP 8-SIDED CATHEDRAL OCTAGON FORTRESS + 8 CORNER SPIRES (ZERO CIRCLE!)
          const isBastion = mutId === 'pld_mut_aegis_bastion';
          const isWrath = mutId === 'pld_mut_aegis_wrath';
          const curR = (fx.radius ?? 3.4) * ts * (0.28 + 0.72 * Math.min(1, t * 1.65));
          const pillarCol = isWrath ? '#fb923c' : '#fef08a';

          ctx.globalAlpha = (1 - t) * 0.48;
          const beamW = snap(ts * 1.3 * (1 - t * 0.4));
          ctx.fillStyle = pillarCol;
          ctx.fillRect(snap(cx - beamW / 2), snap(cy - ts * 4.5), beamW, snap(ts * 4.8));
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(snap(cx - beamW * 0.22), snap(cy - ts * 4.5), snap(beamW * 0.44), snap(ts * 4.8));

          ctx.globalAlpha = (1 - t) * 0.98;
          const drawOct = (rad: number, strokeCol: string, lw: number) => {
            ctx.strokeStyle = strokeCol;
            ctx.lineWidth = lw;
            ctx.beginPath();
            for (let s = 0; s < 8; s++) {
              const a = (s * Math.PI) / 4 + Math.PI / 8;
              const ox = cx + Math.cos(a) * rad;
              const oy = cy + Math.sin(a) * rad;
              if (s === 0) ctx.moveTo(ox, oy);
              else ctx.lineTo(ox, oy);
            }
            ctx.closePath();
            ctx.stroke();
          };
          drawOct(curR, pillarCol, 4.2);
          drawOct(curR * 0.88, '#ffffff', 1.8);

          // 8 corner alabaster spires erupting straight up at each octagon corner!
          const spireH = Math.max(pxUnit * 3, snap(ts * 0.85 * Math.sin(Math.min(1, t * 1.25) * Math.PI)));
          for (let r = 0; r < 8; r++) {
            const ang = (r * Math.PI) / 4 + Math.PI / 8;
            const rx = snap(cx + Math.cos(ang) * curR);
            const ry = snap(cy + Math.sin(ang) * curR);
            ctx.fillStyle = isBastion ? '#facc15' : pillarCol;
            ctx.fillRect(rx - pxUnit * 2, ry - spireH, pxUnit * 4, spireH);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(rx - pxUnit, ry - spireH, pxUnit * 2, pxUnit * 2);
          }
          if (isWrath) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2.4;
            for (let z = 0; z < 8; z++) {
              const a0 = (z * Math.PI) / 4 + Math.PI / 8;
              const a1 = ((z + 1) * Math.PI) / 4 + Math.PI / 8;
              const x0 = cx + Math.cos(a0) * curR;
              const y0 = cy + Math.sin(a0) * curR;
              const x1 = cx + Math.cos(a1) * curR;
              const y1 = cy + Math.sin(a1) * curR;
              ctx.beginPath();
              ctx.moveTo(x0, y0);
              ctx.lineTo((x0 + x1) * 0.5 + (z % 2 === 0 ? 7 : -7), (y0 + y1) * 0.5);
              ctx.lineTo(x1, y1);
              ctx.stroke();
            }
          }
        } else if (spId === 'paladin_aegis_consecration' || ak === 'paladin_purify') {
          // 12. PALADIN PURIFY: SHARP 8-POINTED PRISM DIAMOND STARBURST EXPLODING OUTWARD (ZERO CIRCLE/ELLIPSE!)
          const isRadiance = mutId === 'pld_mut_purify_radiance';
          const isRebuke = mutId === 'pld_mut_purify_rebuke';
          const curR = maxR * (0.22 + 0.78 * Math.min(1, t * 1.55));
          ctx.globalAlpha = (1 - t) * 0.96;
          ctx.translate(cx, cy);
          ctx.rotate(t * (isRebuke ? 0.15 : 0.45));

          // Crisp 8-pointed prism diamond polygon!
          ctx.beginPath();
          for (let i = 0; i < 16; i++) {
            const a = (i * Math.PI) / 8;
            const rr = i % 2 === 0 ? curR : curR * 0.34;
            const vx = Math.cos(a) * rr;
            const vy = Math.sin(a) * rr * 0.82;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fillStyle = isRadiance ? 'rgba(125, 211, 252, 0.25)' : isRebuke ? 'rgba(250, 204, 21, 0.28)' : 'rgba(254, 249, 195, 0.28)';
          ctx.fill();
          ctx.strokeStyle = isRadiance ? '#7dd3fc' : isRebuke ? '#facc15' : '#ffffff';
          ctx.lineWidth = 2.8;
          ctx.stroke();

          // Sharp white inner 4-point prism diamond!
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4;
            const rr = i % 2 === 0 ? curR * 0.74 : curR * 0.18;
            const vx = Math.cos(a) * rr;
            const vy = Math.sin(a) * rr * 0.82;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.0;
          ctx.stroke();
        } else if (spId === 'berserker_bloodlust' || ak === 'berserker_frenzy') {
          // 13. BERSERKER FRENZY: 6 JAGGED VOLCANIC FLOOR FISSURES + ERUPTING CRIMSON FLAME SPIKES (ZERO CIRCLE!)
          const isFury = mutId === 'bsk_mut_bloodlust_fury';
          const isSurge = mutId === 'bsk_mut_bloodlust_siphon';
          const reachPx = ts * (1.85 + Math.min(1, t * 2.2) * 1.15);

          // Erupting crimson flame column behind hero
          const beamW = snap(ts * 1.05 * (1 - t * 0.48));
          ctx.globalAlpha = (1 - t) * 0.56;
          ctx.fillStyle = isSurge ? '#9d174d' : '#991b1b';
          ctx.fillRect(snap(cx - beamW / 2), snap(cy - ts * 3.4), beamW, snap(ts * 3.7));
          ctx.fillStyle = isFury ? '#fde047' : '#ef4444';
          ctx.fillRect(snap(cx - beamW * 0.25), snap(cy - ts * 3.4), snap(beamW * 0.5), snap(ts * 3.7));

          // 6 jagged volcanic cracks splitting straight out across the ground!
          ctx.globalAlpha = (1 - t * 0.85) * 0.98;
          for (let k = 0; k < 6; k++) {
            const ang = (k / 6) * Math.PI * 2 + 0.3;
            const p1x = cx + Math.cos(ang) * reachPx * 0.38 - Math.sin(ang) * 7;
            const p1y = cy + Math.sin(ang) * reachPx * 0.28 + Math.cos(ang) * 7;
            const p2x = cx + Math.cos(ang) * reachPx * 0.72 + Math.sin(ang) * 8;
            const p2y = cy + Math.sin(ang) * reachPx * 0.54 - Math.cos(ang) * 8;
            const p3x = cx + Math.cos(ang) * reachPx;
            const p3y = cy + Math.sin(ang) * reachPx * 0.72;

            ctx.strokeStyle = '#1c0a0e';
            ctx.lineWidth = 6 * (1 - t * 0.45);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(p1x, p1y);
            ctx.lineTo(p2x, p2y);
            ctx.lineTo(p3x, p3y);
            ctx.stroke();

            ctx.strokeStyle = isSurge ? '#e11d74' : '#ef4444';
            ctx.lineWidth = 2.8 * (1 - t * 0.45);
            ctx.stroke();

            // Erupting flame spike at each fissure midpoint!
            const spikeH = snap(ts * (0.45 + (k % 2) * 0.25) * (1 - t * 0.55));
            ctx.fillStyle = isFury && k % 2 === 0 ? '#fde047' : isSurge ? '#f472b6' : '#dc2626';
            ctx.beginPath();
            ctx.moveTo(p2x - 5, p2y + 2);
            ctx.lineTo(p2x, p2y - spikeH);
            ctx.lineTo(p2x + 5, p2y + 2);
            ctx.closePath();
            ctx.fill();

            if (isFury && k % 2 === 0) {
              // Fury mutator: jagged yellow-white lightning fork shooting skyward!
              ctx.strokeStyle = '#fde047';
              ctx.lineWidth = 2.0;
              ctx.beginPath();
              ctx.moveTo(p2x, p2y);
              ctx.lineTo(p2x + 6, p2y - ts * 0.8);
              ctx.lineTo(p2x - 5, p2y - ts * 1.5);
              ctx.stroke();
            }
          }
        } else if (spId === 'berserker_whirlwind' || ak === 'berserker_whirl') {
          // 4. BERSERKER WHIRLWIND: TRUE CENTERED 360° SAWBLADE CYCLONE (centered squarely ON the Berserker!)
          const isVortex = mutId === 'bsk_mut_whirl_vortex';
          const isReaver = mutId === 'bsk_mut_whirl_reave';
          const curR = (fx.radius ?? 2.9) * ts * (0.38 + 0.62 * Math.min(1, t * 1.8));
          ctx.globalAlpha = (1 - t) * 0.96;
          drawPixelRing(ctx, cx, cy, curR, '#1c0a0e', pxUnit, 0.78, 3);
          drawPixelRing(ctx, cx, cy, curR * 0.94, isReaver ? '#e11d74' : '#dc2626', pxUnit, 0.78, 2);
          drawPixelRing(ctx, cx, cy, curR * 0.64, isReaver ? '#f9a8d4' : '#fb923c', pxUnit, 0.78, 2);
          // Spiral wind streaks spinning around the cyclone (pulling inward for Vortex!)
          for (let s = 0; s < (isVortex ? 12 : 8); s++) {
            const ang = (s / (isVortex ? 12 : 8)) * Math.PI * 2 + t * Math.PI * 4.5;
            const dist = isVortex ? curR * (1.18 - t * 0.82) : curR * (0.45 + t * 0.62);
            const sx = snap(cx + Math.cos(ang) * dist);
            const sy = snap(cy + Math.sin(ang) * dist * 0.78);
            ctx.fillStyle = s % 2 === 0 ? (isReaver ? '#f472b6' : '#fb923c') : '#ef4444';
            ctx.fillRect(sx - pxUnit, sy - pxUnit, pxUnit * 2, pxUnit * 2);
          }
        } else if (spId === 'knight_circle_of_protection' || ak === 'circle') {
          // 10. KNIGHT CIRCLE OF PROTECTION: signature smooth sacred circle!
          const isSanctify = mutId === 'kn_mut_circle_wide';
          const isPulse = mutId === 'kn_mut_circle_pulse';
          const curR = maxR * (0.22 + 0.78 * Math.min(1, t * 1.4));
          ctx.globalAlpha = (1 - t) * 0.44;
          const beamW = snap(ts * (isSanctify ? 1.05 : 0.78) * (1 - t * 0.45));
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(snap(cx - beamW / 2), snap(cy - ts * 2.5), beamW, snap(ts * 2.7));
          ctx.fillStyle = '#ffffff';
          const coreW = Math.max(pxUnit * 2, snap(beamW * 0.38));
          ctx.fillRect(snap(cx - coreW / 2), snap(cy - ts * 2.5), coreW, snap(ts * 2.7));

          ctx.globalAlpha = (1 - t) * 0.96;
          drawPixelRing(ctx, cx, cy, curR, fx.color, pxUnit, 0.76, isSanctify ? 3 : 2);
          drawPixelRing(ctx, cx, cy, curR * 0.82, '#fef08a', pxUnit, 0.76, 1);

          const pillarCount = isSanctify ? 12 : 8;
          const pillarH = Math.max(pxUnit * 2, snap(ts * (isSanctify ? 0.56 : 0.45) * Math.sin(Math.min(1, t * 1.2) * Math.PI)));
          for (let r = 0; r < pillarCount; r++) {
            const ang = (r / pillarCount) * Math.PI * 2 + t * 0.45;
            const rx = snap(cx + Math.cos(ang) * curR);
            const ry = snap(cy + Math.sin(ang) * curR * 0.76);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(rx - pxUnit, ry - pillarH, pxUnit * 2, pillarH);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(rx - pxUnit, ry - pillarH, pxUnit * 2, pxUnit);
          }
          if (isPulse) {
            drawPixelRing(ctx, cx, cy, curR * (0.35 + t * 0.75), '#ffffff', pxUnit, 0.76, 2);
          }
        } else if (spId === 'knight_sanctuary_mend' || ak === 'mend_kneel') {
          // 7. KNIGHT SANCTUARY MEND: 3 SPIRALING VERTICAL EMERALD HEALING RIBBONS + FLOATING CROSS (ZERO GROUND CIRCLE!)
          const isAegis = mutId === 'kn_mut_mend_aegis';
          const isBeacon = mutId === 'kn_mut_mend_beacon';
          ctx.globalAlpha = (1 - t) * 0.98;
          // 3 vertical twisting light ribbons rising straight from hero's boots up into the sky!
          for (let r = 0; r < 3; r++) {
            const phase = (r * Math.PI * 2) / 3 + t * 6;
            ctx.strokeStyle = r === 0 ? '#ffffff' : isAegis ? '#facc15' : '#4ade80';
            ctx.lineWidth = r === 0 ? 2.2 : 3.0;
            ctx.beginPath();
            for (let s = 0; s <= 10; s++) {
              const u = s / 10;
              const rx = cx + Math.sin(phase + u * Math.PI * 2) * ts * (0.36 - u * 0.14);
              const ry = cy + ts * 0.42 - (u * ts * 1.45 + t * ts * 0.85);
              if (s === 0) ctx.moveTo(rx, ry);
              else ctx.lineTo(rx, ry);
            }
            ctx.stroke();
          }
          // Glowing floating pixel Cross rising directly above the Knight!
          const crossY = snap(cy - ts * (0.68 + t * 0.72));
          ctx.fillStyle = isAegis ? '#fde047' : '#4ade80';
          ctx.fillRect(snap(cx - pxUnit * 4), crossY - pxUnit, pxUnit * 8, pxUnit * 2);
          ctx.fillRect(snap(cx - pxUnit), crossY - pxUnit * 4, pxUnit * 2, pxUnit * 8);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(snap(cx - pxUnit), crossY - pxUnit, pxUnit * 2, pxUnit * 2);

          if (isAegis) {
            // Aegis mutator: tall crystalline golden DIAMOND ward framing the Knight (NOT a circle!)
            const dr = ts * (0.65 + t * 0.25);
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(cx, cy - dr * 1.15);
            ctx.lineTo(cx + dr * 0.78, cy);
            ctx.lineTo(cx, cy + dr * 0.75);
            ctx.lineTo(cx - dr * 0.78, cy);
            ctx.closePath();
            ctx.stroke();
          } else if (isBeacon) {
            // Beacon mutator: 4 straight light beams linking outward in N/S/E/W!
            const bLen = ts * (0.6 + t * 1.6);
            ctx.strokeStyle = '#86efac';
            ctx.lineWidth = 2.4;
            for (let k = 0; k < 4; k++) {
              const ba = (k * Math.PI) / 2;
              ctx.beginPath();
              ctx.moveTo(cx, cy);
              ctx.lineTo(cx + Math.cos(ba) * bLen, cy + Math.sin(ba) * bLen);
              ctx.stroke();
            }
          }
        } else if (spId === 'knight_mystic_taunt' || ak === 'taunt_bash') {
          // 8. KNIGHT MYSTIC TAUNT: FORWARD SONIC CHEVRONS ))) + BULWARK SQUARE BASTION (ZERO GROUND CIRCLE!)
          const isBulwark = mutId === 'kn_mut_taunt_bulwark';
          const isShock = mutId === 'kn_mut_taunt_shock';
          const colA = isShock ? '#ef4444' : isBulwark ? '#60a5fa' : '#f59e0b';
          ctx.globalAlpha = (1 - t * 0.88) * 0.98;

          // 3 expanding sonic shock chevrons ))) blasting straight out in the Knight's facing direction!
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(angBase);
          for (let w = 0; w < 3; w++) {
            const dist = ts * (0.55 + (t * 2.4 + w * 0.45));
            const halfH = ts * (0.42 + w * 0.28 + t * 0.55);
            ctx.strokeStyle = w === 0 ? '#fef08a' : colA;
            ctx.lineWidth = (3.4 - w * 0.6) * (1 - t * 0.4);
            ctx.beginPath();
            ctx.moveTo(dist - ts * 0.34, -halfH);
            ctx.lineTo(dist + (isShock ? ts * 0.18 : 0), 0);
            ctx.lineTo(dist - ts * 0.34, halfH);
            ctx.stroke();
          }
          ctx.restore();

          if (isBulwark) {
            // Bulwark mutator: sharp SQUARE FORTRESS BASTION frame stamped around the Knight!
            const halfSq = ts * (0.85 + t * 1.15);
            ctx.strokeStyle = '#60a5fa';
            ctx.lineWidth = 3.2;
            ctx.strokeRect(cx - halfSq, cy - halfSq * 0.78, halfSq * 2, halfSq * 1.56);
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 1.6;
            ctx.strokeRect(cx - halfSq * 0.86, cy - halfSq * 0.66, halfSq * 1.72, halfSq * 1.32);
          }
        } else if (spId === 'knight_war_cry' || ak === 'war_cry') {
          // 9. KNIGHT WAR CRY: PLANTED PIXEL WAR-BANNER STANDARD + 3 RISING WINGED V-CHEVRONS (ZERO GROUND CIRCLE!)
          const isValor = mutId === 'kn_mut_warcry_valor';
          const isRally = mutId === 'kn_mut_warcry_rally';
          const colA = isValor ? '#ef4444' : isRally ? '#4ade80' : '#f97316';
          const colB = isRally ? '#38bdf8' : '#fde047';
          ctx.globalAlpha = (1 - t * 0.85) * 0.98;

          // 3 soaring winged V-chevrons shooting upward from the Knight!
          for (let v = 0; v < 3; v++) {
            const lift = ts * (0.25 + t * 1.65 + v * 0.38);
            const span = ts * (0.58 + v * 0.24 + t * 0.32);
            const vy = cy - lift;
            ctx.strokeStyle = v === 0 ? '#ffffff' : v === 1 ? colB : colA;
            ctx.lineWidth = 3.4 - v * 0.6;
            ctx.beginPath();
            ctx.moveTo(cx - span, vy + ts * 0.26);
            ctx.lineTo(cx, vy - ts * 0.14);
            ctx.lineTo(cx + span, vy + ts * 0.26);
            ctx.stroke();
          }

          if (isValor) {
            // Valor mutator: crimson crossed-swords crest flashing high overhead!
            const vy = cy - ts * (1.25 + t * 0.5);
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 3.6;
            ctx.beginPath();
            ctx.moveTo(cx - 14, vy - 12);
            ctx.lineTo(cx + 14, vy + 12);
            ctx.moveTo(cx + 14, vy - 12);
            ctx.lineTo(cx - 14, vy + 12);
            ctx.stroke();
          } else if (isRally) {
            // Rally mutator: twin spiraling emerald/azure wind ribbons shooting upward!
            for (const dir of [-1, 1]) {
              ctx.strokeStyle = dir > 0 ? '#4ade80' : '#38bdf8';
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              for (let s = 0; s <= 8; s++) {
                const u = s / 8;
                const rx = cx + dir * Math.cos(u * Math.PI * 2 + t * 7) * ts * 0.55;
                const ry = cy + ts * 0.2 - u * ts * 1.8 - t * ts * 0.5;
                if (s === 0) ctx.moveTo(rx, ry);
                else ctx.lineTo(rx, ry);
              }
              ctx.stroke();
            }
          }
        } else if (spId === 'knight_radiant_cleave' || ak === 'cleave' || ak === 'bash_spin') {
          // 3. KNIGHT RADIANT CLEAVE: TRUE 135° FRONTAL CONE SHOCKWAVE (ONLY 360° circle if Whirl mutator / Bash Spin!)
          const isBlood = mutId === 'kn_mut_cleave_leech';
          const isWhirl = mutId === 'kn_mut_cleave_whirl' || fx.hitShape === 'circle' || ak === 'bash_spin';
          ctx.globalAlpha = (1 - t) * 0.95;
          if (isWhirl) {
            const curR = (fx.radius ?? 3.3) * ts * (0.3 + 0.7 * t);
            drawPixelRing(ctx, cx, cy, curR, '#facc15', pxUnit, 0.72, 2);
            drawPixelRing(ctx, cx, cy, curR * 0.72, '#ffffff', pxUnit, 0.72, 1);
          } else {
            // Strictly directional 135° frontal golden fan wedge (matches exact server cone hitbox — NO circle!)
            const reachPx = (fx.radius ?? 2.9) * ts * (0.42 + 0.58 * Math.min(1, t * 2.2));
            const halfSpread = (((fx.coneAngleDeg ?? 135) * 0.5) * Math.PI) / 180;
            ctx.translate(sx0, sy0);
            ctx.rotate(angBase);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, reachPx, -halfSpread, halfSpread);
            ctx.closePath();
            ctx.fillStyle = isBlood ? 'rgba(220, 38, 38, 0.28)' : 'rgba(250, 204, 21, 0.28)';
            ctx.fill();
            ctx.strokeStyle = isBlood ? '#f43f5e' : '#fef08a';
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.arc(0, 0, reachPx, -halfSpread, halfSpread);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(0, 0, reachPx * 0.82, -halfSpread * 0.9, halfSpread * 0.9);
            ctx.stroke();
          }
        } else if (spId === 'beginner_wild_swing' && fx.hitShape === 'cone') {
          // 14. BEGINNER BASH (base): crisp 105° frontal wooden shock cone (NO circle!)
          const reachPx = (fx.radius ?? 2.4) * ts * (0.4 + 0.6 * Math.min(1, t * 2.2));
          const halfSpread = (((fx.coneAngleDeg ?? 105) * 0.5) * Math.PI) / 180;
          ctx.globalAlpha = (1 - t) * 0.92;
          ctx.translate(sx0, sy0);
          ctx.rotate(angBase);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, reachPx, -halfSpread, halfSpread);
          ctx.closePath();
          ctx.fillStyle = 'rgba(245, 208, 138, 0.24)';
          ctx.fill();
          ctx.strokeStyle = '#fde68a';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(0, 0, reachPx, -halfSpread, halfSpread);
          ctx.stroke();
        } else if (ak === 'focus') {
          // Contracting stepped pixel archer lock-on ring + snapping emerald crosshair ticks!
          const curR = Math.max(ts * 0.28, maxR * (0.85 - 0.58 * t));
          ctx.globalAlpha = Math.sin(t * Math.PI) * 0.96;
          drawPixelRing(ctx, cx, cy, curR, fx.color, pxUnit, 0.78, 1);
          const tickLen = pxUnit * 4;
          for (let k = 0; k < 4; k++) {
            const ang = (k * Math.PI) / 2;
            const cos = Math.cos(ang);
            const sin = Math.sin(ang);
            ctx.fillStyle = '#ffffff';
            for (let s = 0; s < 4; s++) {
              const d = curR + pxUnit * 2 - s * pxUnit;
              ctx.fillRect(snap(cx + cos * d), snap(cy + sin * d * 0.78), pxUnit, pxUnit);
            }
            ctx.fillStyle = '#4de3c1';
            ctx.fillRect(snap(cx + cos * (curR + tickLen * 0.6)), snap(cy + sin * (curR + tickLen * 0.6) * 0.78), pxUnit, pxUnit);
          }
        } else if (ak === 'bonk') {
          // Heavy Crushing BONK: chunky SQUARE ground crater stamp + corner debris (NO circle!)
          const halfSq = (fx.radius ?? 1.9) * ts * (0.28 + 0.58 * Math.min(1, t * 2.2));
          ctx.globalAlpha = (1 - t) * 0.96;
          ctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
          ctx.fillRect(snap(cx - halfSq), snap(cy - halfSq * 0.65), snap(halfSq * 2), snap(halfSq * 1.3));
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 3.2;
          ctx.strokeRect(snap(cx - halfSq), snap(cy - halfSq * 0.65), snap(halfSq * 2), snap(halfSq * 1.3));
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.6;
          ctx.strokeRect(snap(cx - halfSq * 0.72), snap(cy - halfSq * 0.46), snap(halfSq * 1.44), snap(halfSq * 0.92));
        } else if (spId === 'wizard_starfall') {
          // WIZARD STARFALL: twin (or triple!) blazing celestial comets plunging diagonally -> 8-point astral starburst!
          const isShower = mutId === 'wz_mut_starfall_shower';
          const isNova = mutId === 'wz_mut_starfall_nova';
          const curR = maxR * (0.28 + 0.72 * Math.min(1, t * 1.9));
          const starCol = isNova ? '#c084fc' : '#f59e0b';
          const starHi = isNova ? '#f5d0fe' : '#fef08a';
          const cometCount = isShower ? 3 : 2;
          // Diagonally plunging celestial comets during first half of cast
          if (t < 0.65) {
            const pFall = Math.min(1, t / 0.5);
            for (let c = 0; c < cometCount; c++) {
              const ox = (c - (cometCount - 1) * 0.5) * ts * 0.82;
              const oy = (c % 2 === 0 ? -0.18 : 0.22) * ts;
              const tx = cx + ox;
              const ty = cy + oy;
              const sx = tx + ts * (2.6 - pFall * 2.6);
              const sy = ty - ts * (4.4 - pFall * 4.4);
              const tailX = sx + ts * 1.15;
              const tailY = sy - ts * 1.95;
              ctx.globalAlpha = (1 - pFall * 0.35) * 0.95;
              ctx.strokeStyle = starCol;
              ctx.lineWidth = 6 * (1 - pFall * 0.3);
              ctx.beginPath();
              ctx.moveTo(tailX, tailY);
              ctx.lineTo(sx, sy);
              ctx.stroke();
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              ctx.moveTo((tailX + sx) * 0.5, (tailY + sy) * 0.5);
              ctx.lineTo(sx, sy);
              ctx.stroke();
              // Glowing 4-point comet star head
              ctx.fillStyle = starHi;
              ctx.fillRect(snap(sx - pxUnit * 3), snap(sy - pxUnit), pxUnit * 6, pxUnit * 2);
              ctx.fillRect(snap(sx - pxUnit), snap(sy - pxUnit * 3), pxUnit * 2, pxUnit * 6);
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(snap(sx - pxUnit), snap(sy - pxUnit), pxUnit * 2, pxUnit * 2);
            }
          }
          // Sharp 8-point celestial impact starburst sigil on the ground!
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * 0.7);
          ctx.globalAlpha = (1 - t * 0.88) * 0.96;
          ctx.beginPath();
          for (let i = 0; i < 16; i++) {
            const a = (i * Math.PI) / 8;
            const rr = i % 2 === 0 ? curR : curR * 0.38;
            const vx = Math.cos(a) * rr;
            const vy = Math.sin(a) * rr * 0.76;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fillStyle = isNova ? 'rgba(192, 132, 252, 0.28)' : 'rgba(245, 158, 11, 0.28)';
          ctx.fill();
          ctx.strokeStyle = starCol;
          ctx.lineWidth = 3.0;
          ctx.stroke();
          // Crisp inner 4-point white-gold star core
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4;
            const rr = i % 2 === 0 ? curR * 0.65 : curR * 0.18;
            const vx = Math.cos(a) * rr;
            const vy = Math.sin(a) * rr * 0.76;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.8;
          ctx.stroke();
          ctx.restore();
          // Scattering celestial star shards
          ctx.globalAlpha = (1 - t) * 0.96;
          for (let s = 0; s < 8; s++) {
            const a = (s * Math.PI) / 4 + t * 0.6;
            const d = curR * (0.42 + t * 0.65);
            const sx = snap(cx + Math.cos(a) * d);
            const sy = snap(cy + Math.sin(a) * d * 0.76 - Math.sin(t * Math.PI) * ts * 0.5);
            ctx.fillStyle = s % 2 === 0 ? '#ffffff' : starHi;
            ctx.fillRect(sx - pxUnit, sy, pxUnit * 3, pxUnit);
            ctx.fillRect(sx, sy - pxUnit, pxUnit, pxUnit * 3);
          }
        } else if (spId === 'wizard_frost_nova' || (spId === 'wizard_blink' && fx.text === 'FROST DECOY!')) {
          // WIZARD FROST NOVA / FROST DECOY: 6-armed crystalline snowflake frost-star + erupting glacier spikes!
          const isAegis = mutId === 'wz_mut_frost_aegis';
          const isPierce = mutId === 'wz_mut_frost_pierce';
          const curR = maxR * (0.26 + 0.74 * Math.min(1, t * 2.2));
          const iceOuter = isAegis ? '#67e8f9' : isPierce ? '#38bdf8' : '#7dd3fc';
          ctx.globalAlpha = (1 - t * 0.88) * 0.98;
          // 6-pointed crystalline snowflake frost-star polygon
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * 0.28);
          ctx.beginPath();
          for (let i = 0; i < 12; i++) {
            const a = (i * Math.PI) / 6;
            const rr = i % 2 === 0 ? curR : curR * 0.44;
            const vx = Math.cos(a) * rr;
            const vy = Math.sin(a) * rr * 0.78;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fillStyle = 'rgba(125, 211, 252, 0.24)';
          ctx.fill();
          ctx.strokeStyle = iceOuter;
          ctx.lineWidth = 2.8;
          ctx.stroke();
          // Crisp 6-spoke frost crystal skeleton + side crystal chevrons!
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.0;
          for (let k = 0; k < 6; k++) {
            const a = (k * Math.PI) / 3;
            const ex = Math.cos(a) * curR * 0.94;
            const ey = Math.sin(a) * curR * 0.94 * 0.78;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(ex, ey);
            ctx.stroke();
          }
          ctx.restore();
          // 6 jagged erupting ice crystal spikes bursting upward around the frost perimeter!
          const spikeH = Math.max(pxUnit * 3, snap(ts * 0.78 * Math.sin(Math.min(1, t * 1.4) * Math.PI)));
          for (let k = 0; k < 6; k++) {
            const a = (k * Math.PI) / 3 + 0.25;
            const rx = cx + Math.cos(a) * curR * 0.78;
            const ry = cy + Math.sin(a) * curR * 0.78 * 0.78;
            ctx.fillStyle = '#0c4a6e';
            ctx.beginPath();
            ctx.moveTo(rx - 5, ry + 2);
            ctx.lineTo(rx, ry - spikeH);
            ctx.lineTo(rx + 5, ry + 2);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = k % 2 === 0 ? '#e0f2fe' : iceOuter;
            ctx.beginPath();
            ctx.moveTo(rx - 2.6, ry + 1);
            ctx.lineTo(rx, ry - spikeH * 0.84);
            ctx.lineTo(rx + 2.6, ry + 1);
            ctx.closePath();
            ctx.fill();
          }
        } else if (spId === 'wizard_arcane_bolt') {
          // WIZARD ARCANE BOLT (Inferno detonation): sharp 8-point blazing amber-crimson ember starburst!
          const curR = maxR * (0.25 + 0.75 * Math.min(1, t * 2.4));
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * 0.9);
          ctx.globalAlpha = (1 - t * 0.88) * 0.96;
          ctx.beginPath();
          for (let i = 0; i < 16; i++) {
            const a = (i * Math.PI) / 8;
            const rr = i % 2 === 0 ? curR : curR * 0.42;
            const vx = Math.cos(a) * rr;
            const vy = Math.sin(a) * rr * 0.8;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fillStyle = 'rgba(249, 115, 22, 0.34)';
          ctx.fill();
          ctx.strokeStyle = '#fb923c';
          ctx.lineWidth = 2.8;
          ctx.stroke();
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4;
            const rr = i % 2 === 0 ? curR * 0.58 : curR * 0.2;
            const vx = Math.cos(a) * rr;
            const vy = Math.sin(a) * rr * 0.8;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.stroke();
          ctx.restore();
        } else if (spId === 'wizard_mana_barrier') {
          // WIZARD MANA BARRIER: rotating 6-sided Arcane Rune Hexagon Ward + corner crystal nodes (+ Runic Pulse starburst!)
          const isBurst = mutId === 'wz_mut_barrier_burst' && fx.text === 'RUNIC PULSE!';
          const isMirror = mutId === 'wz_mut_barrier_mirror';
          const hexCol = isBurst ? '#a78bfa' : isMirror ? '#67e8f9' : '#60a5fa';
          const curR = maxR * (isBurst ? 0.28 + 0.72 * Math.min(1, t * 2.1) : 0.42 + 0.46 * Math.min(1, t * 1.8));
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * (isBurst ? 0.9 : 0.45));
          ctx.globalAlpha = (1 - t * 0.86) * 0.96;
          // Crisp 6-sided arcane hexagon prism
          const drawHex = (rad: number, stroke: string, lw: number, fill?: string) => {
            ctx.beginPath();
            for (let s = 0; s < 6; s++) {
              const a = (s * Math.PI) / 3 - Math.PI / 6;
              const vx = Math.cos(a) * rad;
              const vy = Math.sin(a) * rad * 0.82;
              if (s === 0) ctx.moveTo(vx, vy);
              else ctx.lineTo(vx, vy);
            }
            ctx.closePath();
            if (fill) {
              ctx.fillStyle = fill;
              ctx.fill();
            }
            ctx.strokeStyle = stroke;
            ctx.lineWidth = lw;
            ctx.stroke();
          };
          drawHex(curR, hexCol, isBurst ? 3.6 : 3.0, isBurst ? 'rgba(139, 92, 246, 0.24)' : 'rgba(99, 102, 241, 0.18)');
          drawHex(curR * 0.76, '#ffffff', 1.6);
          // 6 glowing runic crystal vertices on the hexagon corners
          for (let s = 0; s < 6; s++) {
            const a = (s * Math.PI) / 3 - Math.PI / 6;
            const vx = snap(Math.cos(a) * curR);
            const vy = snap(Math.sin(a) * curR * 0.82);
            ctx.fillStyle = s % 2 === 0 ? '#ffffff' : hexCol;
            ctx.fillRect(vx - pxUnit * 1.5, vy - pxUnit * 1.5, pxUnit * 3, pxUnit * 3);
          }
          ctx.restore();
        } else if (spId === 'wizard_arcane_brilliance') {
          // WIZARD ARCANE BRILLIANCE: ascending indigo-gold astral constellation pillar + 8-point radiant star crown overhead!
          const isSurge = mutId === 'wz_mut_brilliance_surge';
          const isClarity = mutId === 'wz_mut_brilliance_clarity';
          const colA = isClarity ? '#38bdf8' : isSurge ? '#c084fc' : '#818cf8';
          const colB = isSurge ? '#fde047' : '#e0f2fe';
          const beamW = snap(ts * 0.92 * (1 - t * 0.45));
          ctx.globalAlpha = (1 - t) * 0.46;
          ctx.fillStyle = colA;
          ctx.fillRect(snap(cx - beamW / 2), snap(cy - ts * 3.1), beamW, snap(ts * 3.35));
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(snap(cx - beamW * 0.2), snap(cy - ts * 3.1), snap(beamW * 0.4), snap(ts * 3.35));
          // Blossoming 8-point celestial star-crown rising directly above the Mage!
          const crownY = cy - ts * (0.85 + t * 0.95);
          const crownR = ts * (0.42 + t * 0.42);
          ctx.save();
          ctx.translate(cx, crownY);
          ctx.rotate(t * 1.4);
          ctx.globalAlpha = (1 - t * 0.85) * 0.98;
          ctx.beginPath();
          for (let i = 0; i < 16; i++) {
            const a = (i * Math.PI) / 8;
            const rr = i % 2 === 0 ? crownR : crownR * 0.34;
            const vx = Math.cos(a) * rr;
            const vy = Math.sin(a) * rr;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fillStyle = `${colA}55`;
          ctx.fill();
          ctx.strokeStyle = colB;
          ctx.lineWidth = 2.2;
          ctx.stroke();
          ctx.restore();
          // 6 spiraling starlight mana motes rising up the pillar
          ctx.globalAlpha = (1 - t) * 0.95;
          for (let k = 0; k < 6; k++) {
            const ang = (k / 6) * Math.PI * 2 + t * 5.2;
            const mx = snap(cx + Math.cos(ang) * ts * 0.56);
            const my = snap(cy + ts * 0.25 - (k * 0.26 + t * 1.6) * ts);
            ctx.fillStyle = k % 2 === 0 ? '#ffffff' : colB;
            ctx.fillRect(mx - pxUnit, my - pxUnit, pxUnit * 2, pxUnit * 2);
          }
        } else if (spId === 'wizard_mana_well') {
          // WIZARD MANA WELL: luminous 6-point Starlight Hexagram ley-circle burst + 6 rising amethyst/cyan rune spires!
          const isWide = mutId === 'wz_mut_well_wide';
          const isNova = mutId === 'wz_mut_well_nova';
          const curR = maxR * (0.24 + 0.76 * Math.min(1, t * 1.7));
          const primaryCol = isNova ? '#38bdf8' : '#a78bfa';
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * 0.55);
          ctx.globalAlpha = (1 - t * 0.85) * 0.96;
          // Nested counter-pointing Starlight Hexagram (2 equilateral triangles)
          for (const rotOff of [0, Math.PI / 3]) {
            ctx.beginPath();
            for (let i = 0; i < 3; i++) {
              const a = rotOff + (i * Math.PI * 2) / 3;
              const vx = Math.cos(a) * curR;
              const vy = Math.sin(a) * curR * 0.76;
              if (i === 0) ctx.moveTo(vx, vy);
              else ctx.lineTo(vx, vy);
            }
            ctx.closePath();
            ctx.fillStyle = isNova ? 'rgba(56, 189, 248, 0.16)' : 'rgba(167, 139, 250, 0.18)';
            ctx.fill();
            ctx.strokeStyle = rotOff === 0 ? primaryCol : '#e0f2fe';
            ctx.lineWidth = isWide ? 3.2 : 2.6;
            ctx.stroke();
          }
          ctx.restore();
          // 6 rising crystal mana spires around the hexagram vertices
          const spireH = Math.max(pxUnit * 3, snap(ts * 0.82 * Math.sin(Math.min(1, t * 1.25) * Math.PI)));
          ctx.globalAlpha = (1 - t * 0.85) * 0.96;
          for (let s = 0; s < 6; s++) {
            const a = (s * Math.PI) / 3 + t * 0.55;
            const rx = snap(cx + Math.cos(a) * curR);
            const ry = snap(cy + Math.sin(a) * curR * 0.76);
            ctx.fillStyle = s % 2 === 0 ? primaryCol : '#67e8f9';
            ctx.fillRect(rx - pxUnit * 1.5, ry - spireH, pxUnit * 3, spireH);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(rx - pxUnit, ry - spireH, pxUnit * 2, pxUnit * 2);
          }
        } else if (spId === 'pyro_inferno_meteor') {
          // PYROMANCER INFERNO METEOR: colossal obsidian-magma boulder plummeting diagonally -> volcanic floor cracks + 12-point solar blast!
          const isCataclysm = mutId === 'pyro_mut_meteor_cataclysm';
          const isRefund = mutId === 'pyro_mut_meteor_refund';
          const curR = maxR * (0.28 + 0.72 * Math.min(1, t * 2.0));
          // Plummeting molten meteor boulder in first half of cast
          if (t < 0.52) {
            const pFall = Math.min(1, t / 0.42);
            const mx = cx + ts * (2.4 - pFall * 2.4);
            const my = cy - ts * (4.8 - pFall * 4.8);
            const tailX = mx + ts * 1.45;
            const tailY = my - ts * 2.6;
            ctx.globalAlpha = 0.96;
            ctx.strokeStyle = '#dc2626';
            ctx.lineWidth = isCataclysm ? 18 : 13;
            ctx.beginPath();
            ctx.moveTo(tailX, tailY);
            ctx.lineTo(mx, my);
            ctx.stroke();
            ctx.strokeStyle = '#fb923c';
            ctx.lineWidth = isCataclysm ? 10 : 7;
            ctx.beginPath();
            ctx.moveTo((tailX + mx) * 0.45, (tailY + my) * 0.45);
            ctx.lineTo(mx, my);
            ctx.stroke();
            // Jagged obsidian-lava meteor rock head
            const mRad = ts * (isCataclysm ? 0.58 : 0.46);
            ctx.fillStyle = '#1c0a08';
            ctx.beginPath();
            ctx.arc(mx, my, mRad + 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#7c2d12';
            ctx.beginPath();
            ctx.arc(mx, my, mRad, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fde047';
            ctx.fillRect(snap(mx - mRad * 0.45), snap(my - mRad * 0.2), snap(mRad * 0.9), snap(mRad * 0.35));
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(snap(mx - mRad * 0.25), snap(my - mRad * 0.1), snap(mRad * 0.5), snap(mRad * 0.2));
          }
          // Volcanic radial lava cracks & 12-point solar caldera starburst!
          ctx.globalAlpha = (1 - t * 0.86) * 0.98;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * 0.35);
          ctx.beginPath();
          for (let i = 0; i < 24; i++) {
            const a = (i * Math.PI) / 12;
            const rr = i % 2 === 0 ? curR : curR * 0.48;
            const vx = Math.cos(a) * rr;
            const vy = Math.sin(a) * rr * 0.75;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fillStyle = isRefund ? 'rgba(251, 146, 60, 0.36)' : 'rgba(220, 38, 38, 0.34)';
          ctx.fill();
          ctx.strokeStyle = '#f97316';
          ctx.lineWidth = 3.2;
          ctx.stroke();
          ctx.restore();
          // 6 jagged dark-obsidian & lava ground cracks radiating from impact center
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2 + 0.15;
            const d1 = curR * 0.46;
            const d2 = curR * 0.96;
            const x1 = cx + Math.cos(a) * d1 - Math.sin(a) * 6;
            const y1 = cy + Math.sin(a) * d1 * 0.75 + Math.cos(a) * 5;
            const x2 = cx + Math.cos(a) * d2;
            const y2 = cy + Math.sin(a) * d2 * 0.75;
            ctx.strokeStyle = '#1c0a08';
            ctx.lineWidth = 5.4 * (1 - t * 0.4);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
            ctx.strokeStyle = isRefund ? '#fef08a' : '#fb923c';
            ctx.lineWidth = 2.2 * (1 - t * 0.4);
            ctx.stroke();
          }
          // Flying molten lava boulders arcing upward
          for (let b = 0; b < 8; b++) {
            const ba = (b * Math.PI) / 4 + 0.3;
            const bd = curR * (0.28 + t * 0.78);
            const lift = Math.sin(t * Math.PI) * ts * (0.85 + (b % 2) * 0.35);
            const bx = snap(cx + Math.cos(ba) * bd);
            const by = snap(cy + Math.sin(ba) * bd * 0.75 - lift);
            ctx.fillStyle = b % 2 === 0 ? '#fde047' : '#ef4444';
            ctx.fillRect(bx - pxUnit * 1.5, by - pxUnit * 1.5, pxUnit * 3, pxUnit * 3);
          }
        } else if (spId === 'pyro_flame_aura') {
          // PYROMANCER FLAME MANTLE: sweeping twin solar phoenix fire wings + spiraling ember tongues!
          const isWard = mutId === 'pyro_mut_mantle_ward';
          const isFlare = mutId === 'pyro_mut_mantle_flare';
          const wingSpan = ts * (1.25 + Math.min(1, t * 2.1) * (isFlare ? 1.25 : 0.85));
          ctx.globalAlpha = (1 - t * 0.86) * 0.98;
          // Sweeping twin blazing phoenix wings flanking the Pyromancer
          for (const side of [-1, 1]) {
            ctx.strokeStyle = isWard ? '#fde047' : '#f97316';
            ctx.lineWidth = 4.2 * (1 - t * 0.45);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.quadraticCurveTo(cx + side * wingSpan * 0.6, cy - ts * 1.35, cx + side * wingSpan, cy - ts * 0.45 - t * ts * 0.55);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(cx, cy - ts * 0.08);
            ctx.quadraticCurveTo(cx + side * wingSpan * 0.5, cy - ts * 1.05, cx + side * wingSpan * 0.84, cy - ts * 0.4 - t * ts * 0.45);
            ctx.stroke();
          }
          // 6 spiraling ember flame pillars curling skyward
          for (let f = 0; f < 6; f++) {
            const fa = (f / 6) * Math.PI * 2 + t * 5.0;
            const fr = ts * (0.45 + (isFlare ? t * 1.3 : t * 0.45));
            const fx0 = snap(cx + Math.cos(fa) * fr);
            const fy0 = snap(cy + Math.sin(fa) * fr * 0.68 - t * ts * 0.75);
            const fh = snap(ts * (0.45 + (f % 2) * 0.25) * (1 - t * 0.5));
            ctx.fillStyle = f % 2 === 0 ? '#ef4444' : '#f97316';
            ctx.beginPath();
            ctx.moveTo(fx0 - 5, fy0 + 2);
            ctx.lineTo(fx0, fy0 - fh);
            ctx.lineTo(fx0 + 5, fy0 + 2);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(fx0 - pxUnit, fy0 - fh * 0.5, pxUnit * 2, pxUnit * 2);
          }
        } else if (spId === 'pyro_cinder_nova') {
          // PYROMANCER CINDER NOVA / SOLAR COMBUSTION: blistering 12-point solar-flare sunburst + superheated core!
          const isSunburst = mutId === 'pyro_mut_nova_sunburst';
          const isWildfire = mutId === 'pyro_mut_nova_wildfire';
          const curR = maxR * (0.26 + 0.74 * Math.min(1, t * 2.3));
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * (isWildfire ? 1.1 : 0.65));
          ctx.globalAlpha = (1 - t * 0.86) * 0.98;
          // 12-pointed jagged solar-flare corona
          ctx.beginPath();
          for (let i = 0; i < 24; i++) {
            const a = (i * Math.PI) / 12;
            const rr = i % 2 === 0 ? curR : curR * 0.46;
            const vx = Math.cos(a) * rr;
            const vy = Math.sin(a) * rr * 0.76;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fillStyle = isSunburst ? 'rgba(250, 204, 21, 0.34)' : 'rgba(249, 115, 22, 0.34)';
          ctx.fill();
          ctx.strokeStyle = isSunburst ? '#fde047' : '#f97316';
          ctx.lineWidth = 3.2;
          ctx.stroke();
          // Blazing 6-pointed white-gold inner flare star
          ctx.beginPath();
          for (let i = 0; i < 12; i++) {
            const a = (i * Math.PI) / 6;
            const rr = i % 2 === 0 ? curR * 0.66 : curR * 0.24;
            const vx = Math.cos(a) * rr;
            const vy = Math.sin(a) * rr * 0.76;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fillStyle = 'rgba(254, 240, 138, 0.46)';
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.0;
          ctx.stroke();
          ctx.restore();
          // Outward-blasting incandescent ember sparks
          ctx.globalAlpha = (1 - t) * 0.96;
          for (let e = 0; e < 10; e++) {
            const ea = (e / 10) * Math.PI * 2 + t * 0.8;
            const ed = curR * (0.45 + t * 0.72);
            const ex = snap(cx + Math.cos(ea) * ed);
            const ey = snap(cy + Math.sin(ea) * ed * 0.76 - Math.sin(t * Math.PI) * ts * 0.4);
            ctx.fillStyle = e % 2 === 0 ? '#ffffff' : '#fb923c';
            ctx.fillRect(ex - pxUnit, ey - pxUnit, pxUnit * 2, pxUnit * 2);
          }
        } else if (spId === 'cryo_glacial_blizzard') {
          // CRYOMANCER GLACIAL BLIZZARD: 7 falling jagged icicle spears plunging across the AoE + 6-point arctic crystal vortex!
          const isWhiteout = mutId === 'cryo_mut_blizzard_whiteout';
          const isChill = mutId === 'cryo_mut_blizzard_chill';
          const curR = maxR * (0.32 + 0.68 * Math.min(1, t * 1.9));
          // Counter-rotating frozen 6-point arctic sigil on the floor
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(-t * 0.75);
          ctx.globalAlpha = (1 - t * 0.86) * 0.96;
          ctx.beginPath();
          for (let i = 0; i < 12; i++) {
            const a = (i * Math.PI) / 6;
            const rr = i % 2 === 0 ? curR : curR * 0.56;
            const vx = Math.cos(a) * rr;
            const vy = Math.sin(a) * rr * 0.76;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fillStyle = isWhiteout ? 'rgba(224, 242, 254, 0.34)' : 'rgba(56, 189, 248, 0.28)';
          ctx.fill();
          ctx.strokeStyle = isWhiteout ? '#e0f2fe' : '#38bdf8';
          ctx.lineWidth = 3.0;
          ctx.stroke();
          ctx.restore();
          // 7 jagged icicle spears plunging diagonally from sky across the blizzard zone!
          const spearCount = isWhiteout ? 9 : 7;
          ctx.globalAlpha = (1 - t * 0.84) * 0.98;
          for (let s = 0; s < spearCount; s++) {
            const sa = (s / spearCount) * Math.PI * 2 + 0.4;
            const sd = (s === 0 ? 0 : curR * (0.36 + (s % 3) * 0.22));
            const tx = cx + Math.cos(sa) * sd;
            const ty = cy + Math.sin(sa) * sd * 0.76;
            const drop = Math.max(0, 1 - t * 2.1 + (s % 3) * 0.14);
            const sx = tx + drop * ts * 0.95;
            const sy = ty - drop * ts * 2.4;
            ctx.fillStyle = '#0c4a6e';
            ctx.beginPath();
            ctx.moveTo(sx, sy + 6);
            ctx.lineTo(sx + 8, sy - 20);
            ctx.lineTo(sx + 1, sy - 16);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = s % 2 === 0 ? '#ffffff' : isChill ? '#67e8f9' : '#bae6fd';
            ctx.beginPath();
            ctx.moveTo(sx, sy + 4);
            ctx.lineTo(sx + 6, sy - 17);
            ctx.lineTo(sx + 1.5, sy - 14);
            ctx.closePath();
            ctx.fill();
          }
        } else if (spId === 'cryo_frost_armor') {
          // CRYOMANCER GLACIER ARMOR: tall diamond-cut ice crystal prism shards rising around the Mage + orbiting snowflakes!
          const isCrystal = mutId === 'cryo_mut_armor_crystal';
          const isShatter = mutId === 'cryo_mut_armor_shatter';
          const shardR = ts * (isShatter ? 0.75 + t * 1.45 : 0.72 + t * 0.32);
          const shardH = Math.max(pxUnit * 4, snap(ts * (isCrystal ? 1.15 : 0.92) * Math.sin(Math.min(1, t * 1.35) * Math.PI)));
          ctx.globalAlpha = (1 - t * 0.85) * 0.98;
          // 6 tall translucent faceted diamond ice prisms framing the Cryomancer
          for (let k = 0; k < 6; k++) {
            const a = (k * Math.PI) / 3 + t * 0.9;
            const rx = cx + Math.cos(a) * shardR;
            const ry = cy + Math.sin(a) * shardR * 0.68;
            ctx.fillStyle = '#075985';
            ctx.beginPath();
            ctx.moveTo(rx, ry - shardH);
            ctx.lineTo(rx + 6, ry - shardH * 0.35);
            ctx.lineTo(rx, ry + 4);
            ctx.lineTo(rx - 6, ry - shardH * 0.35);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = k % 2 === 0 ? '#bae6fd' : '#38bdf8';
            ctx.beginPath();
            ctx.moveTo(rx, ry - shardH * 0.9);
            ctx.lineTo(rx + 4, ry - shardH * 0.35);
            ctx.lineTo(rx, ry + 2);
            ctx.lineTo(rx - 4, ry - shardH * 0.35);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(snap(rx - pxUnit), snap(ry - shardH * 0.68), pxUnit * 2, pxUnit * 3);
          }
        } else if (spId === 'cryo_shatter_lance') {
          // CRYOMANCER ICE SHATTER COMBO: explosive diamond ice-prism shatter bursting outward in sharp frost triangles!
          const curR = maxR * (0.24 + 0.76 * Math.min(1, t * 2.4));
          ctx.globalAlpha = (1 - t * 0.86) * 0.98;
          // Central jagged diamond flash
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * 0.5);
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4;
            const rr = i % 2 === 0 ? curR * 0.88 : curR * 0.28;
            const vx = Math.cos(a) * rr;
            const vy = Math.sin(a) * rr * 0.8;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fillStyle = 'rgba(186, 230, 253, 0.36)';
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.4;
          ctx.stroke();
          ctx.restore();
          // 8 flying triangular crystal shrapnel shards exploding outward!
          for (let s = 0; s < 8; s++) {
            const a = (s * Math.PI) / 4 + 0.2;
            const d = curR * (0.35 + t * 0.78);
            const sx = cx + Math.cos(a) * d;
            const sy = cy + Math.sin(a) * d * 0.8;
            ctx.fillStyle = s % 2 === 0 ? '#ffffff' : '#38bdf8';
            ctx.beginPath();
            ctx.moveTo(sx + Math.cos(a) * 9, sy + Math.sin(a) * 7);
            ctx.lineTo(sx - Math.sin(a) * 4, sy + Math.cos(a) * 4);
            ctx.lineTo(sx + Math.sin(a) * 4, sy - Math.cos(a) * 4);
            ctx.closePath();
            ctx.fill();
          }
        } else {
          ctx.strokeStyle = fx.color;
          ctx.globalAlpha = 1 - t;
          ctx.lineWidth = 4 * (1 - t) + 1;
          ctx.beginPath();
          ctx.arc(cx, cy, maxR * (0.25 + 0.75 * t), 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        if (fx.text) {
          this.drawFloatingText(
            ctx,
            fx.text,
            cx,
            cy - 16 - t * 28,
            fx.color,
            1 - t,
            ak === 'bonk' ? 18 : 15
          );
        }
      } else if (fx.kind === 'chop' || fx.kind === 'splash' || fx.kind === 'cook') {
        const cx = (fx.toX + 0.5) * ts;
        const cy = (fx.toY + 0.5) * ts;
        const upText = (fx.text ?? '').toUpperCase();
        const isHerbHit =
          fx.kind === 'chop' &&
          (upText.includes('SNIP') ||
            upText.includes('CLIP') ||
            upText.includes('PLUCK') ||
            upText.includes('ROOT') ||
            upText.includes('TUG') ||
            upText.includes('STEM') ||
            upText.includes('RUSTLE'));
        const isRuneHit =
          fx.kind === 'chop' &&
          (upText.includes('SIPHON') ||
            upText.includes('DRAW') ||
            upText.includes('PULSE') ||
            upText.includes('SURGE') ||
            upText.includes('HUM') ||
            upText.includes('RESIST') ||
            upText.includes('STATIC'));
        const isMineHit =
          fx.kind === 'chop' &&
          !isHerbHit &&
          !isRuneHit &&
          (upText.includes('CLINK') ||
            upText.includes('CHIP') ||
            upText.includes('CRACK') ||
            upText.includes('ORE') ||
            upText.includes('VEIN') ||
            upText.includes('TINK') ||
            upText.includes('HARD ROCK') ||
            (upText.includes('GLANCE') && fx.color === '#94a3b8'));
        const isGlance =
          fx.kind === 'chop' &&
          (upText.includes('TINK') ||
            upText.includes('GLANCE') ||
            upText.includes('HARD ROCK') ||
            upText.includes('THUD') ||
            upText.includes('KNOT') ||
            upText.includes('BARK') ||
            upText.includes('TUG') ||
            upText.includes('STEM') ||
            upText.includes('RUSTLE') ||
            upText.includes('HUM') ||
            upText.includes('RESIST') ||
            upText.includes('STATIC'));
        const isBurntCook = fx.kind === 'cook' && upText.includes('BURNT');
        const count = isBurntCook ? 7 : isGlance ? 4 : 6;
        ctx.save();
        ctx.globalAlpha = (1 - t) * (isGlance ? 0.78 : 1);
        for (let pIdx = 0; pIdx < count; pIdx++) {
          if (isBurntCook) {
            // Billowing charcoal smoke puffs + ember flecks curling up from the overcooked pan/hearth
            const spreadX = ((pIdx % 3) - 1) * (4 + t * 10) + Math.sin(t * 7 + pIdx * 1.4) * 3;
            const riseY = t * (18 + (pIdx % 4) * 7) + pIdx * 1.6;
            const sx0 = cx + spreadX;
            const sy0 = cy - 4 - riseY;
            if (pIdx >= count - 2) {
              ctx.fillStyle = pIdx % 2 === 0 ? '#f97316' : '#ef4444';
              ctx.fillRect(Math.round(sx0 - 1), Math.round(sy0 + 5), 2, 2);
            } else {
              ctx.fillStyle = pIdx % 2 === 0 ? '#334155' : pIdx % 3 === 0 ? '#64748b' : '#94a3b8';
              const r = 2.6 + t * 3.8 + (pIdx % 2);
              ctx.beginPath();
              ctx.arc(sx0, sy0, r, 0, Math.PI * 2);
              ctx.fill();
            }
            continue;
          }
          const ang = (pIdx / count) * Math.PI * 2 + 0.35;
          const dist = t * ts * (fx.kind === 'splash' ? 0.52 : isMineHit ? 0.48 : isRuneHit ? 0.5 : 0.44) * (isGlance ? 0.72 : 1);
          const px0 = cx + Math.cos(ang) * dist;
          const py0 = cy + Math.sin(ang) * dist * 0.65 - Math.sin(t * Math.PI) * (isMineHit || isRuneHit ? 12 : 9);
          ctx.fillStyle =
            fx.kind === 'splash'
              ? pIdx % 2 === 0
                ? '#9beeff'
                : '#ffffff'
              : fx.kind === 'cook'
                ? pIdx % 2 === 0
                  ? '#ffd54f'
                  : '#ff8a3d'
                : isHerbHit
                  ? pIdx % 3 === 0
                    ? '#4ade80'
                    : pIdx % 3 === 1
                      ? '#86efac'
                      : '#fde047'
                  : isRuneHit
                    ? pIdx % 3 === 0
                      ? '#ffffff'
                      : pIdx % 3 === 1
                        ? '#e879f9'
                        : '#38bdf8'
                    : isMineHit
                      ? isGlance
                        ? pIdx % 2 === 0
                          ? '#e2e8f0'
                          : '#94a3b8'
                        : pIdx % 3 === 0
                          ? '#ffffff'
                          : pIdx % 3 === 1
                            ? '#fde047'
                            : '#fb923c'
                      : pIdx % 3 === 0
                        ? '#f3d5a5'
                        : pIdx % 3 === 1
                          ? '#9a683a'
                          : '#4ade80';
          const sz = isGlance ? 3 : isMineHit || isRuneHit ? (pIdx % 2 === 0 ? 3 : 4) : 4;
          ctx.fillRect(Math.round(px0 - sz * 0.5), Math.round(py0 - sz * 0.5), sz, sz);
        }
        if (fx.kind === 'splash' && (fx.color === '#7dd3fc' || fx.color === '#bae6fd')) {
          const rx = ts * (0.18 + t * 0.56);
          const ry = rx * 0.52;
          ctx.strokeStyle = fx.color;
          ctx.lineWidth = 2.1;
          ctx.globalAlpha = (1 - t) * 0.85;
          ctx.beginPath();
          ctx.ellipse(cx, cy + ts * 0.04, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        const suppressedByPop =
          this.skillingItemPops.length > 0 &&
          (fx.kind === 'splash' || fx.kind === 'cook') &&
          Boolean(
            this.self &&
              Math.hypot(fx.toX - this.self.x, fx.toY - this.self.y) <= 1.6 &&
              fx.text &&
              (fx.text.startsWith('+') || fx.text.startsWith('PERFECT!') || fx.text === 'BURNT!')
          );
        if (fx.text && !suppressedByPop) {
          this.drawFloatingText(ctx, fx.text, cx, cy - 16 - t * 28, fx.color, 1 - t * 0.85, isGlance ? 12 : 14);
        }
      } else if (fx.kind === 'gold_pickup') {
        const liveTarget =
          (fx.targetPlayerId ? this.smoothPos.get(fx.targetPlayerId) : undefined) ?? {
            x: fx.toX,
            y: fx.toY
          };
        const sx = (fx.fromX + 0.5) * ts;
        const sy = (fx.fromY + 0.48) * ts;
        const tx = (liveTarget.x + 0.56) * ts;
        const ty = (liveTarget.y + 0.58) * ts;
        const coinSprite = getItemSpriteCanvas('gold');
        const goldVal = fx.value ?? 1;
        const coinCount = goldVal >= 25 ? 3 : goldVal >= 8 ? 2 : 1;
        const flightMs = 320;
        const staggerMs = 42;

        ctx.save();
        ctx.imageSmoothingEnabled = false;
        for (let c = 0; c < coinCount; c++) {
          const cElapsed = elapsed - c * staggerMs;
          if (cElapsed < 0 || cElapsed > flightMs) continue;
          const p = cElapsed / flightMs;
          const eased = p < 0.32 ? (p / 0.32) * 0.2 : 0.2 + Math.pow((p - 0.32) / 0.68, 1.55) * 0.8;
          const sideSpread = coinCount > 1 ? (c - (coinCount - 1) * 0.5) * ts * 0.16 * Math.sin(p * Math.PI) : 0;
          const arcLift = Math.sin(p * Math.PI) * ts * (0.34 + c * 0.05);
          const cx = sx + (tx - sx) * eased + sideSpread;
          const cy = sy + (ty - sy) * eased - arcLift;

          // Subtle trailing golden glint pixel
          const trailP = Math.max(0, p - 0.12);
          const trailEased =
            trailP < 0.32 ? (trailP / 0.32) * 0.2 : 0.2 + Math.pow((trailP - 0.32) / 0.68, 1.55) * 0.8;
          const trx = sx + (tx - sx) * trailEased + sideSpread * 0.7;
          const tryY = sy + (ty - sy) * trailEased - Math.sin(trailP * Math.PI) * ts * (0.34 + c * 0.05);
          ctx.globalAlpha = (1 - p) * 0.52;
          ctx.fillStyle = c % 2 === 0 ? '#fef08a' : '#f59e0b';
          ctx.fillRect(Math.round(trx - 1.5), Math.round(tryY - 1.5), 3, 3);

          const coinScale = p > 0.68 ? 1 - ((p - 0.68) / 0.32) * 0.5 : 0.92 + Math.sin(p * Math.PI) * 0.12;
          const drawSz = Math.max(8, Math.round(ts * 0.44 * coinScale));
          ctx.globalAlpha = p > 0.85 ? (1 - p) / 0.15 : 0.96;
          ctx.drawImage(coinSprite, Math.round(cx - drawSz * 0.5), Math.round(cy - drawSz * 0.5), drawSz, drawSz);
        }

        // Subtle satchel shimmer + 4 micro pixel glints as coins tuck into your bag
        const arriveStart = flightMs - 40;
        const arriveDur = 230;
        if (elapsed >= arriveStart && elapsed <= arriveStart + arriveDur) {
          const ap = (elapsed - arriveStart) / arriveDur;
          ctx.globalAlpha = (1 - ap) * 0.58;
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(tx, ty, ts * (0.09 + ap * 0.2), 0, Math.PI * 2);
          ctx.stroke();
          for (let gIdx = 0; gIdx < 4; gIdx++) {
            const ang = gIdx * (Math.PI * 0.5) + 0.45;
            const dist = ts * (0.08 + ap * 0.24);
            ctx.fillStyle = gIdx % 2 === 0 ? '#fffbeb' : '#fbbf24';
            ctx.fillRect(
              Math.round(tx + Math.cos(ang) * dist - 1.5),
              Math.round(ty + Math.sin(ang) * dist - 1.5),
              3,
              3
            );
          }
        }
        ctx.restore();

        // Crisp +gold float gently rising once the coin reaches your bag
        const textStart = 210;
        if (fx.text && elapsed >= textStart) {
          const tt = Math.min(1, (elapsed - textStart) / Math.max(1, fx.durationMs - textStart));
          const fadeIn = Math.min(1, tt * 5);
          const alpha = fadeIn * (1 - tt * 0.88);
          this.drawFloatingText(
            ctx,
            fx.text,
            (liveTarget.x + 0.5) * ts,
            liveTarget.y * ts - 4 - tt * 28,
            fx.color,
            alpha,
            13
          );
        }
      } else {
        const x = (fx.toX + 0.5) * ts;
        const y = fx.toY * ts - t * 36;
        const rawText = fx.text ?? '';
        const isGlance = rawText.startsWith('GLANCE');
        const isOutgoingHit =
          (fx.kind === 'crit' ||
            (fx.kind === 'damage' && !rawText.startsWith('-') && !rawText.startsWith('WARD') && !isGlance)) &&
          rawText.length > 0;
        if (isOutgoingHit) {
          const skin = DAMAGE_SKINS[this.self?.damageSkin ?? 'classic'] ?? DAMAGE_SKINS.classic;
          const isCrit = fx.kind === 'crit';
          const displayText = isCrit ? `${skin.critPrefix}${rawText}` : rawText;
          const popScale = isCrit ? 1 + Math.max(0, 1 - t * 3.5) * 0.28 : 1;
          const sizeMult =
            this.damageTextScale === 'compact' ? 0.82 : this.damageTextScale === 'large' ? 1.24 : 1;
          const fontSize = Math.round((isCrit ? 17 : 14) * popScale * sizeMult);
          this.drawFloatingText(
            ctx,
            displayText,
            x,
            y,
            isCrit ? skin.critColor : skin.hitColor,
            1 - t * 0.85,
            fontSize,
            skin.critOutline,
            skin.fontFamily
          );
        } else {
          if (fx.kind === 'warning' && rawText === 'STUNNED!') {
            const cx = (fx.toX + 0.5) * ts;
            const cy = (fx.toY + 0.95) * ts;
            const pxUnit = Math.max(2, Math.round(ts / 16));
            ctx.save();
            ctx.globalAlpha = (1 - t) * 0.95;
            drawPixelRing(ctx, cx, cy, ts * (0.25 + t * 0.68), '#fde047', pxUnit, 0.72, 2);
            drawPixelRing(ctx, cx, cy, ts * (0.16 + t * 0.44), '#ffffff', pxUnit, 0.72, 1);
            ctx.restore();
          }
          const sizeMult =
            this.damageTextScale === 'compact' ? 0.86 : this.damageTextScale === 'large' ? 1.18 : 1;
          const fontSize = Math.round(
            (isGlance ? 12 : fx.kind === 'crit' || fx.kind === 'levelup' || fx.kind === 'warning' ? 16 : 14) * sizeMult
          );
          const suppressedByPop =
            this.skillingItemPops.length > 0 &&
            (fx.kind === 'loot' || fx.kind === 'skillup') &&
            Boolean(
              this.self &&
                Math.hypot(fx.toX - this.self.x, fx.toY - this.self.y) <= 1.6 &&
                rawText.startsWith('+')
            );
          if (!suppressedByPop) {
            this.drawFloatingText(ctx, rawText, x, y, fx.color, 1 - t * 0.85, fontSize);
          }
        }
      }
    }

    if (this.levelUpCelebrations.length > 0) {
      for (const cel of this.levelUpCelebrations) {
        const anchor = cel.trackedPlayerId ? this.framePlayerAnchors.get(cel.trackedPlayerId) : undefined;
        const cx = anchor ? anchor.cx : (cel.worldX + 0.5) * ts;
        const footY = anchor ? anchor.footY : (cel.worldY + 0.96) * ts;
        drawLevelUpOverheadPass(ctx, cel, cx, footY, ts, now);
      }
    }

    this.drawSkillingItemPops(ctx, ts, now);
    this.drawWorldGuidanceForeground(ctx, viewW, viewH, ts, now);

    ctx.restore();

    this.drawSubtleDaylightAtmosphere(ctx, viewW, viewH, now);
    this.drawDayNightAtmosphere(ctx, viewW, viewH, now);
    this.drawNightLightPools(ctx, viewW, viewH, ts, now);
    this.drawDarkChamberOverlay(ctx, viewW, viewH, ts, now);
    this.drawAmbientBiomeParticles(ctx, viewW, viewH, now, dtSec);

    const introActive = typeof document !== 'undefined' && document.body.classList.contains('starfall-intro-active');
    if (this.showMinimap && !introActive) {
      this.renderMinimap(ctx, viewW, viewH);
    } else {
      this.lastMinimapBounds = null;
    }

    if (!introActive) {
      this.drawValenholdTourCompassPointer(ctx, viewW, viewH, ts, now);
    }
  }

  private drawDarkChamberOverlay(
    ctx: CanvasRenderingContext2D,
    viewW: number,
    viewH: number,
    ts: number,
    now: number
  ): void {
    if (!this.map?.isDarkChamber || !this.snapshot) return;
    if (this.snapshot.pq?.stageCleared || this.snapshot.pq?.completed) return;

    const w = Math.max(1, Math.round(viewW));
    const h = Math.max(1, Math.round(viewH));
    if (!this.darkMaskCanvas) {
      this.darkMaskCanvas = document.createElement('canvas');
    }
    if (this.darkMaskCanvas.width !== w || this.darkMaskCanvas.height !== h) {
      this.darkMaskCanvas.width = w;
      this.darkMaskCanvas.height = h;
    }
    const mctx = this.darkMaskCanvas.getContext('2d');
    if (!mctx) return;

    const lanterns = this.snapshot.obelisks.filter((o) => o.kind === 'lantern');
    const litCount = lanterns.filter((o) => o.activated || o.stateTag === 'lit').length;
    const darknessAlpha = litCount >= 3 ? 0.44 : litCount === 2 ? 0.72 : litCount === 1 ? 0.83 : 0.91;

    mctx.globalCompositeOperation = 'source-over';
    mctx.clearRect(0, 0, w, h);
    mctx.fillStyle = `rgba(6, 7, 16, ${darknessAlpha})`;
    mctx.fillRect(0, 0, w, h);

    const camOffsetX = Math.round(viewW / 2 - this.camX);
    const camOffsetY = Math.round(viewH / 2 - this.camY);

    mctx.globalCompositeOperation = 'destination-out';
    const punchHole = (wx: number, wy: number, radiusPx: number, innerFrac = 0.28) => {
      const sx = wx * ts + camOffsetX;
      const sy = wy * ts + camOffsetY;
      const g = mctx.createRadialGradient(sx, sy, radiusPx * innerFrac, sx, sy, radiusPx);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(0.6, 'rgba(0,0,0,0.72)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      mctx.fillStyle = g;
      mctx.beginPath();
      mctx.arc(sx, sy, radiusPx, 0, Math.PI * 2);
      mctx.fill();
    };

    const flicker = 1 + Math.sin(now / 150) * 0.035;
    // Party torchlight pools around every player in the dark chamber
    for (const pl of this.snapshot.players) {
      const vp = this.smoothPos.get(pl.id) ?? { x: pl.x, y: pl.y };
      punchHole(vp.x + 0.5, vp.y + 0.45, ts * 3.7 * flicker, 0.25);
    }
    // Wide golden illumination pools around every lit brazier lantern (+ subtle glint near unlit braziers)
    for (const lan of lanterns) {
      const lit = lan.activated || lan.stateTag === 'lit';
      if (lit) {
        punchHole(lan.x + 0.5, lan.y + 0.4, ts * 5.4 * flicker, 0.34);
      } else {
        punchHole(lan.x + 0.5, lan.y + 0.4, ts * 1.45, 0.1);
      }
    }

    ctx.save();
    ctx.drawImage(this.darkMaskCanvas, 0, 0, viewW, viewH);
    ctx.restore();
  }

  private drawSkillingItemPops(ctx: CanvasRenderingContext2D, ts: number, now: number): void {
    if (this.skillingItemPops.length === 0) return;
    const rarityColors: Record<string, string> = {
      common: '#e2e8f0',
      uncommon: '#4ade80',
      rare: '#60a5fa',
      epic: '#c084fc',
      mythic: '#facc15'
    };
    const selfPos = this.self ? this.smoothPos.get(this.self.id) ?? { x: this.self.x, y: this.self.y } : null;
    const sideSign = this.self?.dir === 'left' ? -1 : 1;

    for (let i = this.skillingItemPops.length - 1; i >= 0; i--) {
      const pop = this.skillingItemPops[i];
      const elapsed = now - pop.createdAt;
      if (elapsed < 0) continue;
      if (elapsed >= pop.durationMs) {
        this.skillingItemPops.splice(i, 1);
        continue;
      }

      const t = elapsed / pop.durationMs;
      const isBurntOnly = pop.quantity <= 0 && (pop.burntQuantity ?? 0) > 0;
      const accent = isBurntOnly ? '#f87171' : rarityColors[pop.rarity] ?? '#e2e8f0';
      const isHighRarity = !isBurntOnly && (pop.rarity === 'rare' || pop.rarity === 'epic' || pop.rarity === 'mythic');

      // Gentle pop-in spring scale (0.65 -> 1.12 -> 1.0) off to the hero's open side — never covering hero or station art!
      const popIn = Math.min(1, t / 0.16);
      const scale =
        popIn < 0.65
          ? 0.65 + (popIn / 0.65) * 0.47
          : 1.12 - ((popIn - 0.65) / 0.35) * 0.12;
      const fadeIn = Math.min(1, t * 7);
      const fadeOut = t > 0.68 ? Math.max(0, 1 - (t - 0.68) / 0.32) : 1;
      const alpha = fadeIn * fadeOut * 0.94;

      const anchorX = selfPos ? selfPos.x : pop.worldX;
      const anchorY = selfPos ? selfPos.y : pop.worldY;
      // Float cleanly a full tile off to the side + rising gently upward so hero sprite & station stay 100% unobstructed
      const lateralDrift = sideSign * (ts * 1.12 + Math.sin(t * Math.PI * 0.6) * 5);
      const cx = (anchorX + 0.5) * ts + lateralDrift;
      const floatUp = Math.pow(t, 0.72) * 30;
      const cy = anchorY * ts - ts * 0.72 - floatUp;

      ctx.save();
      ctx.globalAlpha = alpha;

      // Subtle airy rarity glow behind the compact pixel sprite (no opaque dark disc!)
      const haloR = (isHighRarity ? 14 : 11) * scale;
      const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, haloR);
      grad.addColorStop(
        0,
        isBurntOnly ? 'rgba(248, 113, 113, 0.34)' : isHighRarity ? `${accent}52` : 'rgba(255, 255, 255, 0.2)'
      );
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Light airy sparkles
      if (t < 0.55) {
        const st = t / 0.55;
        const sparks = isHighRarity ? 5 : 3;
        ctx.save();
        ctx.globalAlpha = alpha * (1 - st) * 0.85;
        for (let s = 0; s < sparks; s++) {
          const ang = (s / sparks) * Math.PI * 2 + st * 0.85;
          const dist = 7 + st * (isHighRarity ? 12 : 8);
          const sx = Math.round(cx + Math.cos(ang) * dist);
          const sy = Math.round(cy + Math.sin(ang) * dist * 0.78);
          ctx.fillStyle = s % 2 === 0 ? '#ffffff' : accent;
          ctx.fillRect(sx - 1, sy - 1, 2, 2);
        }
        ctx.restore();
      }

      // Crisp 16px pixel item sprite (use dedicated charred dish icon on burnt outcomes!)
      const drawSize = Math.round(16 * scale);
      const sprite = getItemSpriteCanvas(isBurntOnly ? 'burnt_food' : pop.templateId);
      if (sprite) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
          sprite,
          Math.round(cx - drawSize * 0.5),
          Math.round(cy - drawSize * 0.5),
          drawSize,
          drawSize
        );
      }

      // Ultra-compact outlined count tag right beside the sprite (e.g. "+1" or "BURNT") — zero wide dark banner!
      const countLabel = isBurntOnly ? 'BURNT' : `+${pop.quantity}`;
      ctx.font = '800 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const tx = Math.round(cx + drawSize * 0.5 + 3);
      const ty = Math.round(cy + 1);
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(10, 8, 6, 0.9)';
      ctx.strokeText(countLabel, tx, ty);
      ctx.fillStyle = pop.destTag === 'bag' && !isBurntOnly ? '#fde047' : accent;
      ctx.fillText(countLabel, tx, ty);

      ctx.restore();
    }
  }

  /** Steps a living NPC's subtle idle breathing, blinking, artisan work motion, organic strolling & face-player awareness. */
  private stepNpcLivePose(
    npc: NpcState,
    selfPos: { x: number; y: number },
    now: number,
    dtSec: number
  ): { x: number; y: number; pose: NpcPose; facingLeft: boolean } {
    const zoneId = this.map?.id ?? '';
    let st = this.npcLiveStates.get(npc.id);
    if (!st || st.zoneId !== zoneId || Math.hypot(st.homeX - npc.x, st.homeY - npc.y) > 0.25) {
      let seed = 17;
      for (let i = 0; i < npc.id.length; i++) {
        seed = (seed * 31 + npc.id.charCodeAt(i)) & 0xffff;
      }
      st = {
        zoneId,
        x: npc.x,
        y: npc.y,
        homeX: npc.x,
        homeY: npc.y,
        targetX: npc.x,
        targetY: npc.y,
        facingLeft: seed % 3 === 0,
        mode: seed % 2 === 0 ? 'work' : 'idle',
        nextSwitchAt: now + 1800 + (seed % 2600),
        seed
      };
      this.npcLiveStates.set(npc.id, st);
    }

    const distToHero = Math.hypot(selfPos.x - st.x, selfPos.y - st.y);
    const isSpeaking = this.activeDialogueSpeaker?.npcId === npc.id;
    const isCloseGreeting = isSpeaking || distToHero <= 2.6;

    // Counter / narrow-desk clerks stay neatly at their post while still breathing, blinking & turning to greet
    const isCounterAnchored =
      zoneId === 'valenhold_bank' ||
      zoneId === 'valenhold_shop' ||
      zoneId === 'valenhold_salon' ||
      zoneId === 'valenhold_bakery' ||
      zoneId === 'valenhold_library' ||
      zoneId === 'mirrorlake_boathouse' ||
      npc.role === 'banker' ||
      npc.role === 'exchange_clerk';

    if (isCloseGreeting) {
      if (Math.abs(selfPos.x - st.x) > 0.14) {
        st.facingLeft = selfPos.x < st.x;
      }
      if (st.mode === 'stroll') {
        st.mode = 'idle';
        st.targetX = st.x;
        st.targetY = st.y;
        st.nextSwitchAt = now + 2200;
      }
    } else if (now >= st.nextSwitchAt) {
      const roll = ((Math.floor(now / 137) + st.seed * 7) % 100) / 100;
      if (st.mode === 'stroll') {
        st.mode = roll < 0.55 ? 'work' : 'idle';
        st.nextSwitchAt = now + (st.mode === 'work' ? 2400 + (st.seed % 1600) : 2200 + (st.seed % 1800));
      } else if (!isCounterAnchored && roll < 0.36 && this.map) {
        // Pick a short, walkable organic stroll point within 0.45..0.85 tiles of home anchor
        const ang = ((now * 0.0013 + st.seed * 0.77) % (Math.PI * 2));
        const rad = zoneId === 'valenhold_forge' ? 0.52 : 0.78;
        const candX = st.homeX + Math.cos(ang) * rad;
        const candY = st.homeY + Math.sin(ang) * (rad * 0.72);
        const targetCandX = Math.hypot(st.x - st.homeX, st.y - st.homeY) > 0.45 ? st.homeX : candX;
        const targetCandY = Math.hypot(st.x - st.homeX, st.y - st.homeY) > 0.45 ? st.homeY : candY;
        if (isBoxWalkable(this.map, targetCandX, targetCandY)) {
          st.mode = 'stroll';
          st.targetX = targetCandX;
          st.targetY = targetCandY;
          st.nextSwitchAt = now + 3200;
        } else {
          st.mode = st.mode === 'work' ? 'idle' : 'work';
          st.nextSwitchAt = now + 2400 + (st.seed % 1400);
        }
      } else {
        st.mode = st.mode === 'work' ? 'idle' : 'work';
        st.nextSwitchAt = now + (st.mode === 'work' ? 2600 + (st.seed % 1600) : 2200 + (st.seed % 1600));
        if (roll > 0.72) st.facingLeft = !st.facingLeft;
      }
    }

    // Advance smooth grounded strolling toward target point
    let isMoving = false;
    if (st.mode === 'stroll') {
      const dx = st.targetX - st.x;
      const dy = st.targetY - st.y;
      const dist = Math.hypot(dx, dy);
      const step = Math.min(dist, dtSec * 0.95);
      if (dist > 0.04 && step > 0) {
        const nx = st.x + (dx / dist) * step;
        const ny = st.y + (dy / dist) * step;
        if (!this.map || isBoxWalkable(this.map, nx, ny)) {
          st.x = nx;
          st.y = ny;
          if (Math.abs(dx) > 0.03) st.facingLeft = dx < 0;
          isMoving = true;
        } else {
          st.mode = 'idle';
          st.nextSwitchAt = now + 1800;
        }
      } else {
        st.x = st.targetX;
        st.y = st.targetY;
        st.mode = 'work';
        st.nextSwitchAt = now + 2400 + (st.seed % 1400);
      }
    }

    // Resolve natural living pixel-art frame
    let pose: NpcPose = 'idle0';
    if (isMoving) {
      const stridePhase = Math.floor((now + st.seed * 53) / 210) % 2;
      pose = stridePhase === 0 ? 'walkL' : 'walkR';
    } else if (isSpeaking) {
      // Lively conversational gesture cadence while speaking to the player
      const talkPhase = Math.floor((now + st.seed * 29) / 360) % 4;
      pose = talkPhase === 0 ? 'idle0' : talkPhase === 1 ? 'work1' : talkPhase === 2 ? 'idle1' : 'idle0';
    } else if (!isCloseGreeting && st.mode === 'work') {
      const workCycleMs = npc.sprite === 'npc_blacksmith' || npc.sprite === 'npc_woodsman' || npc.sprite === 'npc_miner' ? 440 : 620;
      const workPhase = Math.floor((now + st.seed * 71) / workCycleMs) % 2;
      pose = workPhase === 0 ? 'work0' : 'work1';
    } else {
      // Natural calm chest breathing + occasional quick 160ms eye blink every ~4.1s
      const blinkSlot = (now + st.seed * 193) % 4100;
      if (blinkSlot < 160) {
        pose = 'blink';
      } else {
        pose = Math.floor((now + st.seed * 89) / 860) % 2 === 0 ? 'idle0' : 'idle1';
      }
    }

    return { x: st.x, y: st.y, pose, facingLeft: st.facingLeft };
  }

  /** Role-specific living ambient micro-FX emitted while artisans work (anvil sparks, wood gleam, chalice motes, etc.). */
  private drawNpcAmbientWorkFx(
    ctx: CanvasRenderingContext2D,
    spriteKey: string,
    cx: number,
    cy: number,
    ts: number,
    now: number,
    facingLeft: boolean,
    isStrikePhase: boolean
  ): void {
    const dir = facingLeft ? -1 : 1;
    const handX = cx + dir * ts * 0.42;
    const handY = cy - ts * 0.08;
    ctx.save();
    if (spriteKey === 'npc_blacksmith' && isStrikePhase) {
      for (let i = 0; i < 3; i++) {
        const ph = ((now / 380 + i * 0.33) % 1);
        const sx = Math.round(handX + dir * (3 + ph * 10) + (i - 1) * 3);
        const sy = Math.round(handY + 6 - Math.sin(ph * Math.PI) * 10 + ph * 4);
        ctx.globalAlpha = (1 - ph) * 0.92;
        ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#fb923c';
        ctx.fillRect(sx, sy, 2, 2);
      }
    } else if (spriteKey === 'npc_woodsman' && isStrikePhase) {
      // Crisp bright honed-steel axe glint & tiny pale timber shaving
      const ph = (now / 420) % 1;
      ctx.globalAlpha = (1 - ph) * 0.86;
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(Math.round(handX + dir * 6), Math.round(handY - 6), 3, 2);
      ctx.fillStyle = '#d9b078';
      ctx.fillRect(Math.round(handX + dir * (4 + ph * 8)), Math.round(handY + ph * 9), 2, 2);
    } else if (spriteKey === 'npc_miner' && isStrikePhase) {
      const ph = (now / 400) % 1;
      ctx.globalAlpha = (1 - ph) * 0.85;
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(Math.round(handX + dir * (4 + ph * 8)), Math.round(handY - 4 - Math.sin(ph * Math.PI) * 6), 2, 2);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(Math.round(handX + dir * (2 + ph * 6)), Math.round(handY - 2 + ph * 5), 2, 2);
    } else if (spriteKey === 'npc_healer') {
      for (let i = 0; i < 2; i++) {
        const ph = ((now / 950 + i * 0.5) % 1);
        const sx = Math.round(handX + Math.sin(ph * 6 + i) * 4);
        const sy = Math.round(handY - ph * 14);
        ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.85;
        ctx.fillStyle = i === 0 ? '#86efac' : '#fef08a';
        ctx.fillRect(sx, sy, 2, 2);
      }
    } else if (spriteKey === 'npc_angler' && isStrikePhase) {
      const ph = (now / 620) % 1;
      ctx.globalAlpha = (1 - ph) * 0.78;
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(Math.round(handX + dir * 7), Math.round(handY + 6 + ph * 6), 2, 2);
    } else if (spriteKey === 'npc_instructor_wizard' || spriteKey === 'npc_zahra') {
      const ang = now * 0.006;
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = spriteKey === 'npc_zahra' ? '#fde047' : '#7dd3fc';
      ctx.fillRect(Math.round(handX + Math.cos(ang) * 6), Math.round(handY - 8 + Math.sin(ang) * 4), 2, 2);
    } else if ((spriteKey === 'npc_merchant' || spriteKey === 'npc_exchange' || spriteKey === 'npc_banker') && isStrikePhase) {
      const ph = (now / 580) % 1;
      ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.9;
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(Math.round(handX + dir * 3), Math.round(handY - ph * 8), 2, 2);
    }
    ctx.restore();
  }

  /** Animated pumping double-board leather bellows feeding air gusts & hot embers into a forge furnace. */
  private drawForgeBellowsMotion(
    ctx: CanvasRenderingContext2D,
    anchorX: number,
    anchorY: number,
    ts: number,
    now: number,
    activeBoost: boolean,
    dir: 1 | -1
  ): void {
    const period = activeBoost ? 340 : 680;
    const pump = (Math.sin(now / period) + 1) * 0.5; // 0 = compressed, 1 = expanded
    const w = Math.max(14, Math.round(ts * 0.58));
    const maxH = Math.max(10, Math.round(ts * 0.36));
    const minH = Math.max(5, Math.round(ts * 0.16));
    const curH = Math.round(minH + pump * (maxH - minH));
    const bx = Math.round(anchorX - w * 0.5);
    const baseY = Math.round(anchorY);
    const topY = baseY - curH;

    ctx.save();
    // Ground contact shadow beneath bellows timber frame
    ctx.fillStyle = 'rgba(20, 14, 10, 0.34)';
    ctx.fillRect(bx + 1, baseY + 1, w - 2, 3);
    // Iron nozzle pointing toward furnace mouth
    const nozzleX = dir > 0 ? bx + w - 2 : bx - 5;
    ctx.fillStyle = '#140f0c';
    ctx.fillRect(nozzleX, baseY - 6, 7, 5);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(nozzleX + 1, baseY - 5, 5, 3);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(nozzleX + 1, baseY - 5, 4, 1);

    // Lower stationary oak board
    ctx.fillStyle = '#140f0c';
    ctx.fillRect(bx - 1, baseY - 4, w + 2, 5);
    ctx.fillStyle = '#784421';
    ctx.fillRect(bx, baseY - 3, w, 3);

    // Pleated tanned-leather accordion belly expanding & compressing!
    const pleatH = Math.max(2, curH - 5);
    ctx.fillStyle = '#140f0c';
    ctx.fillRect(bx + 1, topY + 2, w - 3, pleatH + 1);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(bx + 2, topY + 3, w - 5, Math.max(1, pleatH - 1));
    ctx.fillStyle = '#b45309';
    if (pleatH >= 5) {
      ctx.fillRect(bx + 3, topY + 3 + Math.floor(pleatH * 0.35), w - 7, 1);
      ctx.fillRect(bx + 3, topY + 3 + Math.floor(pleatH * 0.68), w - 7, 1);
    }

    // Upper hinged oak pump paddle + brass handle lifting & squeezing!
    ctx.fillStyle = '#140f0c';
    ctx.fillRect(bx - 2, topY - 1, w + 3, 5);
    ctx.fillStyle = '#9a5b2c';
    ctx.fillRect(bx - 1, topY, w + 1, 3);
    ctx.fillStyle = '#d99b52';
    ctx.fillRect(bx, topY, w - 2, 1);
    // Brass rivets on paddle
    ctx.fillStyle = '#fde047';
    ctx.fillRect(bx + 2, topY + 1, 1, 1);
    ctx.fillRect(bx + w - 4, topY + 1, 1, 1);

    // Hot ember air-gust puffing out of the nozzle during the down-stroke!
    if (pump < 0.45) {
      const gustAlpha = (0.45 - pump) / 0.45;
      const puffX = dir > 0 ? nozzleX + 7 : nozzleX - 5;
      ctx.globalAlpha = gustAlpha * (activeBoost ? 0.92 : 0.68);
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(puffX + (dir > 0 ? 1 : -1), baseY - 6, 3, 3);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(puffX + (dir > 0 ? 4 : -4), baseY - 8 - Math.round(gustAlpha * 3), 2, 2);
    }
    ctx.restore();
  }

  /** Animated rotating sandstone wheel spokes & bright sparks over any Grindstone prop/station. */
  private drawGrindstoneMotion(
    ctx: CanvasRenderingContext2D,
    wheelCx: number,
    wheelCy: number,
    ts: number,
    now: number,
    seed: number,
    activeBoost: boolean
  ): void {
    const r = Math.max(4, Math.round(ts * 0.17));
    const speed = activeBoost ? 0.018 : 0.0085;
    const angle = now * speed + seed;
    ctx.save();
    // Crisp rotating spoke dots & rim highlight showing continuous wheel spin
    for (let i = 0; i < 4; i++) {
      const a = angle + i * (Math.PI * 0.5);
      const sx = Math.round(wheelCx + Math.cos(a) * r * 0.72);
      const sy = Math.round(wheelCy + Math.sin(a) * r * 0.72);
      ctx.fillStyle = i % 2 === 0 ? '#e7e5e4' : '#78716c';
      ctx.fillRect(sx - 1, sy - 1, 2, 2);
    }
    // Iron axle bolt glint
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(Math.round(wheelCx) - 1, Math.round(wheelCy) - 1, 2, 2);
    // Periodic bright white-gold honing sparks flicking off the spinning rim!
    const sparkCount = activeBoost ? 4 : 2;
    for (let s = 0; s < sparkCount; s++) {
      const ph = ((now / (activeBoost ? 340 : 620) + seed * 0.3 + s * (1 / sparkCount)) % 1);
      const sparkX = Math.round(wheelCx - r * 0.4 - ph * ts * (activeBoost ? 0.34 : 0.2));
      const sparkY = Math.round(wheelCy - r * 0.55 - Math.sin(ph * Math.PI) * ts * 0.18 + ph * ts * 0.14);
      ctx.globalAlpha = (1 - ph) * (activeBoost ? 0.95 : 0.65);
      ctx.fillStyle = s % 2 === 0 ? '#fef08a' : '#fb923c';
      ctx.fillRect(sparkX, sparkY, 2, 2);
    }
    ctx.restore();
  }

  /** Animated cool white-blue steam wisps & surface ripples rising off a blacksmith Quench Trough. */
  private drawQuenchSteamMotion(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    surfaceY: number,
    ts: number,
    now: number,
    seed: number
  ): void {
    ctx.save();
    // Shimmering water glint across the trough surface
    const shimmerX = Math.round(centerX - ts * 0.14 + Math.sin(now / 380 + seed) * 3);
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(shimmerX, Math.round(surfaceY + ts * 0.1), Math.max(3, Math.round(ts * 0.14)), 2);

    // Three gentle rising translucent steam curls
    for (let i = 0; i < 3; i++) {
      const ph = ((now / 1550 + seed * 0.4 + i * 0.33) % 1);
      const wx = Math.round(centerX + Math.sin(ph * Math.PI * 2 + seed + i) * 4 + (i - 1) * 3);
      const wy = Math.round(surfaceY - ph * ts * 0.48);
      const sz = ph < 0.5 ? 2 : 3;
      ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.48;
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(wx, wy, sz, sz);
    }
    ctx.restore();
  }

  private drawNightLightPools(
    ctx: CanvasRenderingContext2D,
    viewW: number,
    viewH: number,
    ts: number,
    now: number
  ): void {
    if (!this.map || !this.snapshot) return;
    const nightW = this.getOutdoorNightWeight();
    const isCozyInterior = Boolean(this.map.isInterior || this.map.id.startsWith('guild_hall_'));
    const isDarkCave =
      this.map.id.includes('crypt') ||
      this.map.id.includes('caldera') ||
      this.map.id === 'ironpeak_depths' ||
      this.map.id === 'sanctum';
    const isDaytimeAccent = nightW < 0.08 && !isCozyInterior;

    const camOffsetX = this.hasRenderTransform ? this.lastOffsetX : Math.round(viewW / 2 - this.camX);
    const camOffsetY = this.hasRenderTransform ? this.lastOffsetY : Math.round(viewH / 2 - this.camY);
    const strength = isCozyInterior
      ? 0.42
      : isDarkCave
        ? 0.44
        : isDaytimeAccent
          ? 0.19
          : Math.max(0.22, nightW * 0.68);
    const warmGlow = this.getGlowSprite('night_warm_pool', [
      [0, 'rgba(255, 212, 126, 0.50)'],
      [0.45, 'rgba(244, 142, 48, 0.20)'],
      [1, 'rgba(244, 142, 48, 0)']
    ]);
    const emeraldGlow = this.getGlowSprite('day_emerald_pool', [
      [0, 'rgba(134, 239, 172, 0.42)'],
      [0.48, 'rgba(52, 211, 153, 0.15)'],
      [1, 'rgba(52, 211, 153, 0)']
    ]);
    const crystalNightGlow = this.getGlowSprite('night_crystal_pool', [
      [0, 'rgba(125, 211, 252, 0.46)'],
      [0.5, 'rgba(139, 92, 246, 0.18)'],
      [1, 'rgba(139, 92, 246, 0)']
    ]);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 0. Batched Y-sorted additive halos (street lamp lantern heads & forge hearths — zero mid-Y-sort GPU blend switches!)
    if (this.deferredAdditiveHalos.length > 0) {
      for (let i = 0; i < this.deferredAdditiveHalos.length; i++) {
        const h = this.deferredAdditiveHalos[i];
        const sx = h.wx + camOffsetX;
        const sy = h.wy + camOffsetY;
        const r = h.radius;
        if (sx + r < 0 || sx - r > viewW || sy + r < 0 || sy - r > viewH) continue;
        ctx.globalAlpha = Math.min(0.95, h.alpha);
        ctx.drawImage(h.sprite, sx - r, sy - r, r * 2, r * 2);
      }
      this.deferredAdditiveHalos.length = 0;
    }

    const drawPool = (wx: number, wy: number, radiusPx: number, sprite: HTMLCanvasElement, alpha: number) => {
      const sx = wx * ts + camOffsetX;
      const sy = wy * ts + camOffsetY;
      if (sx + radiusPx < 0 || sx - radiusPx > viewW || sy + radiusPx < 0 || sy - radiusPx > viewH) return;
      ctx.globalAlpha = Math.min(0.84, alpha);
      ctx.drawImage(sprite, sx - radiusPx, sy - radiusPx, radiusPx * 2, radiusPx * 2);
    };

    // 1. Braziers, street lamps (dusk/night/interior bloom — daytime head halos already batched above!) & arcane crystals
    const props = this.getMapProps();
    const radiusScale = isDaytimeAccent && !isDarkCave ? 0.68 : 1;
    if (props) {
      for (const prop of props) {
        if (prop.kind === 'brazier') {
          const flick = 0.92 + 0.08 * Math.sin(now / 150 + prop.x * 2.1 + prop.y);
          drawPool(prop.x + 0.5, prop.y + 0.42, ts * 2.05 * radiusScale * flick, warmGlow, strength * 0.85);
        } else if (prop.kind === 'street_lamp' && (!isDaytimeAccent || isDarkCave)) {
          const flick = 0.95 + 0.05 * Math.sin(now / 210 + prop.x * 1.9 + prop.y);
          drawPool(prop.x + 0.5, prop.y + 0.22, ts * 2.15 * radiusScale * flick, warmGlow, strength * 0.80);
        } else if (prop.kind === 'arcane_crystal') {
          const pulse = 0.9 + 0.1 * Math.sin(now / 260 + prop.x);
          drawPool(prop.x + 0.5, prop.y + 0.4, ts * 1.95 * radiusScale * pulse, crystalNightGlow, strength * 0.76);
        }
      }
    }

    // 2. Campfires, Forges/Smelters, Alchemy Cauldrons & Runic Altars
    for (const node of this.snapshot.resourceNodes ?? []) {
      if (node.kind === 'campfire') {
        const flick = 0.9 + 0.1 * Math.sin(now / 130 + node.x * 1.7);
        drawPool(node.x + 0.5, node.y + 0.5, ts * 2.15 * radiusScale * flick, warmGlow, strength * 0.9);
      } else if (node.kind === 'anvil') {
        const flick = 0.91 + 0.09 * Math.sin(now / 115 + node.x * 2.3);
        drawPool(node.x + 0.5, node.y + 0.55, ts * 2.0 * radiusScale * flick, warmGlow, strength * 0.94);
      } else if (node.kind === 'cauldron') {
        const pulse = 0.92 + 0.08 * Math.sin(now / 220 + node.x * 1.9);
        drawPool(node.x + 0.5, node.y + 0.5, ts * 1.65 * radiusScale * pulse, emeraldGlow, strength * 0.72);
      } else if (node.kind === 'rune_altar') {
        drawPool(node.x + 0.5, node.y + 0.45, ts * 1.85 * radiusScale, crystalNightGlow, strength * 0.72);
      } else if (node.kind === 'crafting_bench') {
        const flick = 0.94 + 0.06 * Math.sin(now / 180 + node.x * 1.5);
        drawPool(node.x + 0.5, node.y + 0.45, ts * 1.55 * radiusScale * flick, warmGlow, strength * 0.65);
      } else if (node.kind === 'fletching_bench') {
        drawPool(node.x + 0.5, node.y + 0.5, ts * 1.35 * radiusScale, warmGlow, strength * 0.45);
      } else if (node.kind === 'wayfaring_course') {
        drawPool(node.x + 0.5, node.y + 0.45, ts * 1.45 * radiusScale, emeraldGlow, strength * 0.52);
      }
    }

    // 3. Warm Valenhold, Mirrorlake, Heartland Outpost & Starfall building window & hearth halos
    //    (In bright daytime, highlight the forge, wizard tower & sanctuary; full town window glow blooms at dusk/night!)
    const litBuildings = getZoneBuildings(this.map.id);
    if (litBuildings.length > 0) {
      const bldgAlpha = isDaytimeAccent ? 0.14 : Math.max(0.20, nightW * 0.48);
      for (const b of litBuildings) {
        const isForge = b.kind === 'cottage_forge';
        const isWizardTower = b.kind === 'tower_wizard';
        const isSanctuary = b.kind === 'cottage_sanctuary';
        if (isDaytimeAccent && !isForge && !isWizardTower && !isSanctuary) continue;
        const effectiveAlpha = isForge
          ? Math.max(0.26, bldgAlpha * 1.35)
          : isWizardTower
            ? Math.max(0.18, bldgAlpha * 1.15)
            : bldgAlpha;
        if (effectiveAlpha <= 0.01) continue;
        const glowSprite = isWizardTower
          ? crystalNightGlow
          : isSanctuary
            ? emeraldGlow
            : warmGlow;
        const flick = isForge
          ? 0.9 + 0.1 * Math.sin(now / 135 + b.x)
          : 0.96 + 0.04 * Math.sin(now / 380 + b.x * 1.3);
        const radMult = (isForge ? 0.64 : 0.62) * (isDaytimeAccent ? 0.78 : 1.0);
        const gx = isForge ? b.x + b.w * 0.76 : b.kind === 'cottage_boathouse' ? b.x + b.w * 0.84 : b.x + b.w * 0.5;
        const gy = isForge ? b.y + b.h * 0.58 : b.y + b.h * 0.64;
        drawPool(gx, gy, ts * b.w * radMult * flick, glowSprite, effectiveAlpha);
      }
    }

    // 4. Active combat spell bursts & projectiles illuminate the scene
    if (!isDaytimeAccent) {
      for (const fx of this.effects) {
        if (fx.kind === 'aoe' || fx.kind === 'slash' || fx.kind === 'blink') {
          const rem = 1 - Math.min(1, (now - fx.createdAt) / Math.max(1, fx.durationMs));
          drawPool(fx.toX + 0.5, fx.toY + 0.5, ts * ((fx.radius ?? 1.5) * 1.1), warmGlow, rem * strength * 0.65);
        }
      }
    }

    ctx.restore();
  }

  /**
   * Subtle, crisp biome-matched daylight atmosphere: pre-baked warm upper-left sunlight lift +
   * edge depth vignette (1 fast cached drawImage — zero per-frame full-screen radial gradients!)
   * plus cached soft-feathered diagonal sunbeams in wooded & heartland biomes.
   */
  private drawSubtleDaylightAtmosphere(
    ctx: CanvasRenderingContext2D,
    viewW: number,
    viewH: number,
    now: number
  ): void {
    if (!this.map) return;
    const nightW = this.getOutdoorNightWeight();
    const dayFactor = Math.max(0, 1 - nightW * 1.35);
    if (dayFactor <= 0.02) return;

    const id = this.map.id;
    const isForest =
      id === 'whisperwood' ||
      id === 'highland_watch' ||
      id === 'briarwood_thicket' ||
      id === 'briarwood_chapel_grounds' ||
      id === 'blightwood_outskirts' ||
      id === 'blightwood_glade';
    const isSunlitHeartland =
      id === 'valenhold' ||
      id === 'meadows' ||
      id === 'meadows_quarry' ||
      id === 'sunbrook_crossing' ||
      id === 'tutorial_island' ||
      id === 'tutorial_grove';
    const isWaterSide =
      id === 'mirrorlake' || id === 'starlight_cove' || id === 'starlight_shoals' || isTutorialZoneId(id);
    const isVolcanic =
      id === 'obsidian_caldera' || id === 'caldera_core' || id === 'ironpeak_depths' || id === 'valenhold_forge';
    const isDungeon =
      id.startsWith('crypt') || id.startsWith('pq_') || id.startsWith('rift_') || id === 'sanctum';

    // 1. Pre-baked smooth low-res (256x160) sun-lift + vignette overlay (rebuilt only on zone/time change!)
    const qDay = Math.round(dayFactor * 20) / 20;
    const biomeTag = isVolcanic
      ? 'volc'
      : isDungeon
        ? 'dung'
        : this.map.isInterior
          ? 'int'
          : isForest
            ? 'for'
            : isWaterSide
              ? 'wat'
              : 'sun';
    const overlayKey = `${biomeTag}|${qDay}`;
    if (!this.atmosphereOverlayCanvas || this.atmosphereOverlayKey !== overlayKey) {
      const ow = 256;
      const oh = 160;
      const oc = this.atmosphereOverlayCanvas ?? document.createElement('canvas');
      if (oc.width !== ow || oc.height !== oh) {
        oc.width = ow;
        oc.height = oh;
      }
      const octx = oc.getContext('2d');
      if (octx) {
        octx.clearRect(0, 0, ow, oh);
        if (!this.map.isInterior && !isDungeon && !isVolcanic) {
          const sunR = ow * 0.74;
          const sunGrad = octx.createRadialGradient(ow * 0.12, oh * 0.08, 0, ow * 0.12, oh * 0.08, sunR);
          if (isWaterSide) {
            sunGrad.addColorStop(0, `rgba(232, 248, 255, ${(0.088 * qDay).toFixed(3)})`);
            sunGrad.addColorStop(0.5, `rgba(254, 246, 204, ${(0.038 * qDay).toFixed(3)})`);
            sunGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          } else if (isForest) {
            sunGrad.addColorStop(0, `rgba(254, 243, 180, ${(0.075 * qDay).toFixed(3)})`);
            sunGrad.addColorStop(0.55, `rgba(187, 247, 208, ${(0.03 * qDay).toFixed(3)})`);
            sunGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          } else {
            sunGrad.addColorStop(0, `rgba(255, 244, 204, ${(0.088 * qDay).toFixed(3)})`);
            sunGrad.addColorStop(0.55, `rgba(255, 228, 170, ${(0.034 * qDay).toFixed(3)})`);
            sunGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          }
          octx.fillStyle = sunGrad;
          octx.fillRect(0, 0, ow, oh);
        } else if (isVolcanic) {
          const heatGrad = octx.createLinearGradient(0, oh, 0, oh * 0.32);
          heatGrad.addColorStop(0, `rgba(234, 88, 12, ${(0.095 * qDay).toFixed(3)})`);
          heatGrad.addColorStop(1, 'rgba(234, 88, 12, 0)');
          octx.fillStyle = heatGrad;
          octx.fillRect(0, 0, ow, oh);
        } else if (this.map.isInterior && !isDungeon) {
          const hearthR = ow * 0.62;
          const hearthGrad = octx.createRadialGradient(ow * 0.5, oh * 0.36, 0, ow * 0.5, oh * 0.36, hearthR);
          hearthGrad.addColorStop(0, 'rgba(255, 222, 154, 0.072)');
          hearthGrad.addColorStop(0.6, 'rgba(245, 172, 82, 0.028)');
          hearthGrad.addColorStop(1, 'rgba(245, 172, 82, 0)');
          octx.fillStyle = hearthGrad;
          octx.fillRect(0, 0, ow, oh);
        }

        const vigR = Math.hypot(ow, oh) * 0.56;
        const vig = octx.createRadialGradient(ow * 0.5, oh * 0.5, vigR * 0.58, ow * 0.5, oh * 0.5, vigR);
        vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
        if (isForest) {
          vig.addColorStop(1, `rgba(8, 26, 16, ${(0.12 * qDay).toFixed(3)})`);
        } else if (isDungeon || isVolcanic) {
          vig.addColorStop(1, `rgba(10, 8, 20, ${(0.14 * qDay).toFixed(3)})`);
        } else if (this.map.isInterior) {
          vig.addColorStop(1, `rgba(20, 12, 6, ${(0.12 * qDay).toFixed(3)})`);
        } else {
          vig.addColorStop(1, `rgba(15, 23, 42, ${(0.075 * qDay).toFixed(3)})`);
        }
        octx.fillStyle = vig;
        octx.fillRect(0, 0, ow, oh);
      }
      this.atmosphereOverlayCanvas = oc;
      this.atmosphereOverlayKey = overlayKey;
    }

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.atmosphereOverlayCanvas, 0, 0, viewW, viewH);

    // 2. Soft drifting diagonal sunlight shafts using cached sunbeam sprites (zero per-frame gradient/path fills!)
    if ((isForest || isSunlitHeartland) && !this.map.isInterior) {
      const beamSprite = this.getSunbeamSprite(isForest);
      const beamCount = isForest ? 3 : 2;
      const slantSkew = 0.42;
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < beamCount; i++) {
        const sway = Math.sin(now / 3600 + i * 2.1) * viewW * 0.032;
        const baseX = viewW * (isForest ? 0.16 + i * 0.31 : 0.18 + i * 0.44) + sway;
        const beamW = viewW * (isForest ? 0.088 + (i % 2) * 0.025 : 0.095);
        const baseAlpha = isForest ? 0.056 : 0.034;
        ctx.save();
        ctx.globalAlpha = (baseAlpha + 0.012 * Math.sin(now / 2400 + i * 1.7)) * dayFactor;
        ctx.transform(1, 0, slantSkew, 1, baseX, 0);
        ctx.drawImage(beamSprite, 0, 0, beamW, viewH);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  private getOutdoorNightWeight(): number {
    if (!this.dayNightCycle || !this.map || this.map.isInterior) return 0;
    const id = this.map.id;
    if (
      id.startsWith('pq_') ||
      id.startsWith('rift_') ||
      id.startsWith('trial_') ||
      id.startsWith('crypt') ||
      id.includes('caldera') ||
      id === 'sanctum'
    ) {
      return 0;
    }
    // 24-minute smooth real-time cycle: 0.00-0.12 dawn, 0.12-0.58 day, 0.58-0.74 dusk, 0.74-1.00 night
    const phase = ((Date.now() / 1000) % 1440) / 1440;
    if (phase >= 0.74) return Math.min(1, (phase - 0.74) / 0.08);
    if (phase < 0.06) return Math.max(0, 1 - phase / 0.06);
    if (phase >= 0.64 && phase < 0.74) return ((phase - 0.64) / 0.1) * 0.5;
    return 0;
  }

  private drawDayNightAtmosphere(
    ctx: CanvasRenderingContext2D,
    viewW: number,
    viewH: number,
    now: number
  ): void {
    if (!this.dayNightCycle || !this.map || this.map.isInterior) return;
    const id = this.map.id;
    if (
      id.startsWith('pq_') ||
      id.startsWith('rift_') ||
      id.startsWith('trial_') ||
      id.startsWith('crypt') ||
      id.includes('caldera') ||
      id === 'sanctum'
    ) {
      return;
    }
    const phase = ((Date.now() / 1000) % 1440) / 1440;
    let tint: string | null = null;
    let fireflyAlpha = 0;

    if (phase < 0.12) {
      // Dawn: soft rose-gold morning warmth
      const w = Math.sin((phase / 0.12) * Math.PI);
      tint = `rgba(255, 178, 108, ${(0.08 * w).toFixed(3)})`;
    } else if (phase >= 0.58 && phase < 0.74) {
      // Golden dusk
      const t = (phase - 0.58) / 0.16;
      const w = Math.sin(t * Math.PI);
      tint = `rgba(235, 118, 62, ${(0.14 * w).toFixed(3)})`;
      fireflyAlpha = Math.max(0, (t - 0.4) * 0.8);
    } else if (phase >= 0.74) {
      // Moonlit twilight / starlit night
      const t = Math.min(1, (phase - 0.74) / 0.08);
      const fadeOut = phase > 0.94 ? (1 - phase) / 0.06 : 1;
      const w = t * fadeOut;
      tint = `rgba(14, 24, 58, ${(0.28 * w).toFixed(3)})`;
      fireflyAlpha = 0.85 * w;
    }

    if (tint) {
      ctx.save();
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    }

    // Gentle warm golden fireflies drifting over outdoor zones at dusk & night
    if (fireflyAlpha > 0.08 && this.showWeather) {
      ctx.save();
      const count = 14;
      for (let i = 0; i < count; i++) {
        const seed = i * 97.3;
        const fx = ((Math.sin(now / 4200 + seed) * 0.5 + 0.5) * viewW + ((i * 73) % Math.max(1, viewW))) % Math.max(1, viewW);
        const fy = ((Math.cos(now / 3600 + seed * 1.3) * 0.5 + 0.5) * viewH + ((i * 59) % Math.max(1, viewH))) % Math.max(1, viewH);
        const blink = 0.35 + 0.65 * Math.max(0, Math.sin(now / 520 + seed));
        ctx.globalAlpha = fireflyAlpha * blink;
        ctx.fillStyle = '#fde047';
        ctx.fillRect(Math.round(fx), Math.round(fy), 2, 2);
        ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
        ctx.fillRect(Math.round(fx) - 1, Math.round(fy) - 1, 4, 4);
      }
      ctx.restore();
    }
  }

  private getMapProps(): WorldPropPlacement[] | undefined {
    if (!this.map) return undefined;
    if (this.map.id === 'valenhold') return VALENHOLD_PROPS;
    if (this.map.id.startsWith('guild_hall_')) return INTERIOR_PROPS.guild_hall;
    return INTERIOR_PROPS[this.map.id];
  }

  setManualWaypoint(zoneId: string | null): void {
    this.manualWaypointZoneId = zoneId;
  }

  getManualWaypoint(): string | null {
    return this.manualWaypointZoneId;
  }

  private getActiveNavigationBeacon(): NavigationBeacon | null {
    if (this.manualWaypointZoneId && this.map?.id === this.manualWaypointZoneId) {
      this.manualWaypointZoneId = null;
    }
    return resolveActiveNavigationBeacon(this.self, this.map, this.snapshot, this.manualWaypointZoneId);
  }

  private isActivelyDoingBeaconSkill(beacon: NavigationBeacon | null): boolean {
    if (!beacon || !this.self) return false;
    const active = this.self.activeSkill;
    if (beacon.targetKind === 'fishing_spot') {
      return active === 'fishing' || this.selfFishingSessionActive || this.selfFishingVisual !== null;
    }
    if (!active) return false;
    switch (beacon.targetKind) {
      case 'tree':
        return active === 'woodcutting';
      case 'ore_vein':
        return active === 'mining';
      case 'herb_patch':
      case 'cauldron':
        return active === 'herblore';
      case 'rune_essence_rock':
      case 'rune_altar':
        return active === 'runecrafting';
      case 'campfire':
        return active === 'cooking';
      case 'anvil':
        return active === 'smithing';
      case 'fletching_bench':
        return active === 'fletching';
      case 'crafting_bench':
        return active === 'crafting';
      default:
        return false;
    }
  }

  /**
   * Draws foreground pulsing overhead guidance arrows + concise Starfall action tags
   * strictly AFTER all trees, canopies, buildings, stations, NPCs, and monsters are painted
   * so guidance arrows are NEVER occluded behind foliage or rooftops.
   */
  private drawWorldGuidanceForeground(
    ctx: CanvasRenderingContext2D,
    viewW: number,
    viewH: number,
    ts: number,
    now: number
  ): void {
    // Keep the scene clean while actively conversing with an NPC in the RPG Dialogue Bar
    if (this.activeDialogueSpeaker) return;
    const beacon = this.getActiveNavigationBeacon();
    if (!beacon || !this.self || this.isActivelyDoingBeaconSkill(beacon)) return;

    const pulse = 0.5 + 0.5 * Math.sin(now / 240);
    const bob = Math.sin(now / 210) * 4.5;
    const liftTiles = beacon.verticalOffsetTiles ?? getBeaconVerticalOffsetTiles(beacon.targetKind);

    const drawOverheadArrow = (
      ax: number,
      ay: number,
      color: string,
      scale: number,
      alpha: number
    ): void => {
      ctx.save();
      ctx.translate(Math.round(ax), Math.round(ay));
      ctx.scale(scale, scale);
      ctx.globalAlpha = alpha;

      // Soft outer glow halo behind the arrow for crisp contrast against grass, water & stone
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha * (0.2 + pulse * 0.14);
      ctx.beginPath();
      ctx.arc(0, -1, 11.5, 0, Math.PI * 2);
      ctx.fill();

      // Bold downward arrow silhouette (shaft + wide arrowhead matching UI coach arrows)
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.strokeStyle = 'rgba(14, 10, 6, 0.94)';
      ctx.lineWidth = 2.2;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 9);
      ctx.lineTo(-8, -0.5);
      ctx.lineTo(-3.4, -0.5);
      ctx.lineTo(-3.4, -9.5);
      ctx.lineTo(3.4, -9.5);
      ctx.lineTo(3.4, -0.5);
      ctx.lineTo(8, -0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crisp inner highlight ridge
      ctx.fillStyle = 'rgba(255, 252, 232, 0.62)';
      ctx.beginPath();
      ctx.moveTo(0, 5.4);
      ctx.lineTo(-4.2, 0.6);
      ctx.lineTo(-1.5, 0.6);
      ctx.lineTo(-1.5, -7);
      ctx.lineTo(1.5, -7);
      ctx.lineTo(1.5, 0.6);
      ctx.lineTo(4.2, 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    // Subtle secondary overhead mini-arrows over alternate standing tutorial gather spots
    if (beacon.secondaryTargets && beacon.secondaryTargets.length > 0) {
      for (let i = 0; i < beacon.secondaryTargets.length; i++) {
        const sec = beacon.secondaryTargets[i];
        const sx = (sec.x + 0.5) * ts;
        const sy = (sec.y + 0.55) * ts - liftTiles * ts + Math.sin(now / 260 + i * 1.1) * 3;
        drawOverheadArrow(sx, sy, beacon.color, 0.68, 0.66);
      }
    }

    // Check whether the edge-clamped off-screen compass pill is currently active for this beacon:
    // if so, yield the primary overhead tag pill so the two pills never collide at the viewport border!
    const bx = (beacon.x + 0.5) * ts;
    const edgeCompassActive = Boolean(
      computeOffscreenCompassPointer({
        worldX: bx,
        worldY: (beacon.y + 0.5) * ts,
        camX: this.camX,
        camY: this.camY,
        viewW,
        viewH,
        pillW: 24,
        pillH: 24,
        pulse
      })
    );

    // Primary objective bold overhead pulsing arrow
    const arrowY = (beacon.y + 0.55) * ts - liftTiles * ts + bob;
    const isTutorial = beacon.source === 'tutorial';
    drawOverheadArrow(bx, arrowY, beacon.color, isTutorial ? 1.08 + pulse * 0.08 : 0.92, 0.96);

    // Compact semi-transparent action callout tag right above the arrow on Tutorial Island
    // (only when target is comfortably on-screen so it never overlaps the edge compass pill!)
    if (isTutorial && beacon.actionTag && !edgeCompassActive) {
      ctx.save();
      ctx.font = '700 10.5px Inter, system-ui, sans-serif';
      const label = beacon.actionTag;
      const textW = Math.ceil(ctx.measureText(label).width);
      const pillW = textW + 14;
      const pillH = 19;
      const pillX = Math.round(bx - pillW * 0.5);
      const pillY = Math.round(arrowY - 14 - pillH);

      ctx.fillStyle = 'rgba(16, 12, 8, 0.84)';
      ctx.strokeStyle = beacon.color;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 9.5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef9c3';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, bx, pillY + pillH * 0.5 + 0.5);
      ctx.restore();
    }
  }

  private getOffscreenCompassAvoidRects(now: number, viewW: number, viewH: number): HudAvoidRect[] {
    const rects: HudAvoidRect[] = [];
    if (this.lastMinimapBounds && this.lastMinimapBounds.w > 0 && this.lastMinimapBounds.h > 0) {
      rects.push(this.lastMinimapBounds);
    }

    const vpKey = `${Math.round(viewW)}x${Math.round(viewH)}`;
    if (
      typeof document !== 'undefined' &&
      (this.compassHudAvoidViewportKey !== vpKey || now - this.compassHudAvoidStamp > 350)
    ) {
      this.compassHudAvoidViewportKey = vpKey;
      this.compassHudAvoidStamp = now;
      const domRects: HudAvoidRect[] = [];
      const canvasRect = this.canvas.getBoundingClientRect();

      const toLocalRect = (el: Element | null): HudAvoidRect | null => {
        if (!el || (el as HTMLElement).hidden) return null;
        const r = el.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return null;
        return {
          x: r.left - canvasRect.left,
          y: r.top - canvasRect.top,
          w: r.width,
          h: r.height
        };
      };

      const mergeRects = (items: HudAvoidRect[]): HudAvoidRect | null => {
        if (items.length === 0) return null;
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        for (const r of items) {
          if (r.x < minX) minX = r.x;
          if (r.y < minY) minY = r.y;
          if (r.x + r.w > maxX) maxX = r.x + r.w;
          if (r.y + r.h > maxY) maxY = r.y + r.h;
        }
        return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
      };

      // Top-center Starfall tutorial guide bar, top-left Tasks tracker & bottom-left Chat box
      for (const id of ['tutorial-tracker', 'pinned-quest-hud', 'hud-chat-box']) {
        const r = toLocalRect(document.getElementById(id));
        if (r) domRects.push(r);
      }

      // Contextual NPC / skill / loot interact pills when visible
      const contextRects: HudAvoidRect[] = [];
      for (const id of ['btn-npc-nearby', 'btn-skill-nearby', 'btn-loot-nearby']) {
        const r = toLocalRect(document.getElementById(id));
        if (r) contextRects.push(r);
      }
      const mergedContext = mergeRects(contextRects);
      if (mergedContext) domRects.push(mergedContext);

      // Right-edge MP / Food quickslot stack (kept separate from radial combat arc so open space to its left stays usable)
      const flaskRects: HudAvoidRect[] = [];
      for (const id of ['btn-mp-pot', 'btn-hp-pot']) {
        const r = toLocalRect(document.getElementById(id));
        if (r) flaskRects.push(r);
      }
      const mergedFlasks = mergeRects(flaskRects);
      if (mergedFlasks) domRects.push(mergedFlasks);

      // Bottom-right radial combat skill arc, attack orb, movement slot & bar-swap toggle
      const clusterElements = document.querySelectorAll(
        '#spell-slots > *, #movement-slots > *, #btn-auto-attack, #btn-bar-swap'
      );
      const clusterRects: HudAvoidRect[] = [];
      clusterElements.forEach((el) => {
        const r = toLocalRect(el);
        if (r) clusterRects.push(r);
      });
      const mergedCluster = mergeRects(clusterRects);
      if (mergedCluster) domRects.push(mergedCluster);

      this.compassHudAvoidRects = domRects;
    }

    for (const r of this.compassHudAvoidRects) {
      rects.push(r);
    }
    return rects;
  }

  private drawValenholdTourCompassPointer(
    ctx: CanvasRenderingContext2D,
    viewW: number,
    viewH: number,
    ts: number,
    now: number
  ): void {
    if (this.activeDialogueSpeaker) return;
    const beacon = this.getActiveNavigationBeacon();
    if (!beacon || !this.self) return;

    // Inside compact building interiors, the exit doorway already displays a glowing mat, overhead
    // pulsing arrow, and minimap marker — never clutter small rooms with an extra edge arrow.
    if (this.map?.isInterior && beacon.targetKind === 'portal') return;

    const worldX = (beacon.x + 0.5) * ts;
    const worldY = (beacon.y + 0.5) * ts;
    const pulse = 0.5 + 0.5 * Math.sin(now / 260);
    const arrowFootprint = 24;

    const layout = computeOffscreenCompassPointer({
      worldX,
      worldY,
      camX: this.camX,
      camY: this.camY,
      viewW,
      viewH,
      pillW: arrowFootprint,
      pillH: arrowFootprint,
      pulse,
      avoidRects: this.getOffscreenCompassAvoidRects(now, viewW, viewH)
    });
    if (!layout) return;

    const { pillCx, pillCy, angle } = layout;
    const nudge = pulse * 3.0;
    const ax = Math.round(pillCx + Math.cos(angle) * nudge);
    const ay = Math.round(pillCy + Math.sin(angle) * nudge);

    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(angle);

    // Soft outer glow halo behind the guiding arrow for clean contrast over grass, water & stone
    ctx.fillStyle = beacon.color;
    ctx.globalAlpha = 0.18 + pulse * 0.12;
    ctx.beginPath();
    ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
    ctx.fill();

    // Small, crisp outlined guiding arrow pointing directly toward the tracked objective (no words)
    ctx.globalAlpha = 0.96;
    ctx.fillStyle = beacon.color;
    ctx.strokeStyle = 'rgba(15, 11, 8, 0.94)';
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-0.5, -7.5);
    ctx.lineTo(-0.5, -3.2);
    ctx.lineTo(-9.5, -3.2);
    ctx.lineTo(-9.5, 3.2);
    ctx.lineTo(-0.5, 3.2);
    ctx.lineTo(-0.5, 7.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crisp inner specular highlight ridge
    ctx.fillStyle = 'rgba(255, 252, 232, 0.62)';
    ctx.beginPath();
    ctx.moveTo(6.4, 0);
    ctx.lineTo(0.6, -4.0);
    ctx.lineTo(0.6, -1.4);
    ctx.lineTo(-6.8, -1.4);
    ctx.lineTo(-6.8, 1.4);
    ctx.lineTo(0.6, 1.4);
    ctx.lineTo(0.6, 4.0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawProjectile(
    ctx: CanvasRenderingContext2D,
    proj: ProjectileState,
    ts: number,
    extraSec: number,
    now: number
  ): void {
    const px = (proj.x + proj.vx * extraSec + 0.5) * ts;
    // Match 1.5x hero torso/bow/staff height (+0.36t, same as Knight slash pivot) so arrows & spells exit right off the weapon!
    const yOffset = proj.ownerKind === 'player' ? 0.36 : 0.48;
    const py = (proj.y + proj.vy * extraSec + yOffset) * ts;
    const ang = Math.atan2(proj.vy, proj.vx);
    const scale = ts / 48;

    ctx.save();
    ctx.translate(px, py);

    if (proj.style === 'arrow') {
      ctx.rotate(ang);
      // Dark outline + wooden shaft + gleaming steel broadhead + feathered fletching
      ctx.fillStyle = '#1b140e';
      ctx.fillRect(-11 * scale, -2.2 * scale, 20 * scale, 4.4 * scale);
      ctx.fillStyle = '#a8713a';
      ctx.fillRect(-10 * scale, -1.2 * scale, 16 * scale, 2.4 * scale);
      // Fletching feathers
      ctx.fillStyle = proj.color;
      ctx.fillRect(-11 * scale, -3.5 * scale, 5 * scale, 2 * scale);
      ctx.fillRect(-11 * scale, 1.5 * scale, 5 * scale, 2 * scale);
      // Sharp steel arrowhead
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(11 * scale, 0);
      ctx.lineTo(5 * scale, -4 * scale);
      ctx.lineTo(6.5 * scale, 0);
      ctx.lineTo(5 * scale, 4 * scale);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#1b140e';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (proj.style === 'fireball') {
      ctx.rotate(ang);
      const flick = Math.sin(now / 45 + px) * 1.4 * scale;
      // Dancing ember sparks trailing behind the magma core
      ctx.fillStyle = '#ffb347';
      ctx.beginPath();
      ctx.arc(-11 * scale, Math.sin(now / 55 + py) * 3.5 * scale, 1.8 * scale, 0, Math.PI * 2);
      ctx.arc(-8.5 * scale, -Math.cos(now / 50 + px) * 3.2 * scale, 1.4 * scale, 0, Math.PI * 2);
      ctx.fill();
      // Fiery outer flame trail
      ctx.fillStyle = '#26110a';
      ctx.beginPath();
      ctx.ellipse(-2 * scale, 0, 10.5 * scale, 6.8 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d9411e';
      ctx.beginPath();
      ctx.ellipse(-2.5 * scale, 0, 9.2 * scale + flick * 0.4, 5.5 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff922b';
      ctx.beginPath();
      ctx.ellipse(0.5 * scale, 0, 6.2 * scale, 4.2 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3a6';
      ctx.beginPath();
      ctx.arc(2.5 * scale, 0, 3 * scale, 0, Math.PI * 2);
      ctx.fill();
    } else if (proj.style === 'web') {
      // Briar Spider's tangled Silk Web Ball with wispy trailing silk threads & crisscrossing spiderweb spokes!
      ctx.save();
      ctx.rotate(ang);
      // Fluttering sticky silk strands trailing behind flight vector
      ctx.strokeStyle = 'rgba(230, 238, 255, 0.78)';
      ctx.lineWidth = 1.4 * scale;
      ctx.lineCap = 'round';
      for (const offsetY of [-3.4, 0, 3.4]) {
        const wave = Math.sin(now / 75 + offsetY) * 2.2 * scale;
        ctx.beginPath();
        ctx.moveTo(-4 * scale, offsetY * scale);
        ctx.quadraticCurveTo(-9.5 * scale, (offsetY + wave * 0.5) * scale, -14 * scale, (offsetY * 0.7 - wave * 0.4) * scale);
        ctx.stroke();
      }
      ctx.restore();

      // Spinning tangled web sphere
      const r = 8.4 * scale;
      ctx.rotate(now / 145);
      // Dark crisp outline for instant contrast on grass & stone
      ctx.fillStyle = '#1f1c2b';
      ctx.beginPath();
      ctx.arc(0, 0, r + 1.6 * scale, 0, Math.PI * 2);
      ctx.fill();
      // Soft translucent pale-lavender silk orb body
      ctx.fillStyle = '#dce4f7';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f5f8ff';
      ctx.beginPath();
      ctx.arc(-1.2 * scale, -1.2 * scale, r * 0.72, 0, Math.PI * 2);
      ctx.fill();
      // Crisscrossing spiderweb spokes & concentric silk rings
      ctx.strokeStyle = '#7582a3';
      ctx.lineWidth = 1.15 * scale;
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
      ctx.stroke();
      // Bright silk core glint
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-2 * scale, -2 * scale, 2.2 * scale, 0, Math.PI * 2);
      ctx.fill();
    } else if (proj.style === 'slime') {
      // Emerald Slime's bubbling acid-green Slime Glob teardrop with wobbling droplets!
      ctx.rotate(ang);
      const wob = Math.sin(now / 65 + px) * 0.9 * scale;
      // Trailing slime droplets
      ctx.fillStyle = '#143819';
      ctx.beginPath();
      ctx.arc(-10.5 * scale, wob, 3.1 * scale, 0, Math.PI * 2);
      ctx.arc(-14.5 * scale, -wob * 0.8, 2.1 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#58e867';
      ctx.beginPath();
      ctx.arc(-10.5 * scale, wob, 1.9 * scale, 0, Math.PI * 2);
      ctx.arc(-14.5 * scale, -wob * 0.8, 1.2 * scale, 0, Math.PI * 2);
      ctx.fill();
      // Teardrop glob body with crisp dark-green outline
      ctx.fillStyle = '#113316';
      ctx.beginPath();
      ctx.moveTo(-9.5 * scale, 0);
      ctx.quadraticCurveTo(-2 * scale, -8.2 * scale, 6.5 * scale, -4.6 * scale);
      ctx.arc(4.2 * scale, 0, 5.8 * scale, -0.9, 0.9);
      ctx.quadraticCurveTo(-2 * scale, 8.2 * scale, -9.5 * scale, 0);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#2eb844';
      ctx.beginPath();
      ctx.ellipse(0.5 * scale, 0, 7.2 * scale, 5.2 * scale + wob * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = proj.color;
      ctx.beginPath();
      ctx.ellipse(1.5 * scale, -0.5 * scale, 5.2 * scale, 3.7 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      // Glossy acid-bubble highlight
      ctx.fillStyle = '#ebffed';
      ctx.beginPath();
      ctx.arc(3 * scale, -1.8 * scale, 1.9 * scale, 0, Math.PI * 2);
      ctx.fill();
    } else if (proj.style === 'wave') {
      ctx.rotate(ang);
      const isCleaver = proj.mutatorId === 'kn_mut_wave_pierce';
      const isSolar = proj.mutatorId === 'kn_mut_wave_nova';
      const arcR = (isCleaver ? 16.5 : isSolar ? 14.5 : 13) * scale;
      const span = isCleaver ? 0.98 : 0.85;
      if (isCleaver) {
        // Cleaver mutator: trailing platinum wind-slice streaks behind a razor twin-edged lance crescent!
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
        ctx.lineWidth = 1.8 * scale;
        for (const wy of [-7, 0, 7]) {
          ctx.beginPath();
          ctx.moveTo(-4 * scale, wy * scale);
          ctx.lineTo(-16 * scale, wy * 0.85 * scale);
          ctx.stroke();
        }
      } else if (isSolar) {
        // Solar mutator: blazing fiery amber corona + orbiting solar flare sparks!
        const flick = Math.sin(now / 45 + px) * 2.2 * scale;
        ctx.fillStyle = 'rgba(251, 146, 60, 0.34)';
        ctx.beginPath();
        ctx.arc(3 * scale, 0, 12.5 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-10 * scale, (-7 + flick * 0.4) * scale, 3 * scale, 3 * scale);
        ctx.fillRect(-12 * scale, (5 - flick * 0.4) * scale, 2.5 * scale, 2.5 * scale);
      }
      // Knight's sweeping noble golden sword shockwave crescent!
      ctx.strokeStyle = '#1f150c';
      ctx.lineWidth = (isCleaver ? 8.2 : 7) * scale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-4 * scale, 0, arcR, -span, span);
      ctx.stroke();
      ctx.strokeStyle = isSolar ? '#fb923c' : proj.color;
      ctx.lineWidth = (isCleaver ? 5.2 : 4.5) * scale;
      ctx.beginPath();
      ctx.arc(-4 * scale, 0, arcR, -span, span);
      ctx.stroke();
      if (isCleaver) {
        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 2.6 * scale;
        ctx.beginPath();
        ctx.arc(-2 * scale, 0, arcR * 0.84, -0.78, 0.78);
        ctx.stroke();
      }
      ctx.strokeStyle = isSolar ? '#fef08a' : '#ffffff';
      ctx.lineWidth = 2.0 * scale;
      ctx.beginPath();
      ctx.arc(-3 * scale, 0, arcR, -0.68, 0.68);
      ctx.stroke();
    } else if (proj.style === 'rend_rift') {
      // Berserker Lv.34 Crimson Rend: WICKED JAGGED V-SHAPED CRIMSON & OBSIDIAN EARTH-TEARING RIFT WAVE!
      // Completely unmistakable from Knight's noble golden crescent wave!
      ctx.rotate(ang);
      const isArtery = proj.mutatorId === 'bsk_mut_rend_artery';
      const isReave = proj.mutatorId === 'bsk_mut_rend_siphon';
      const mainCol = isReave ? '#be185d' : isArtery ? '#ff1e3c' : '#dc2626';
      const hiCol = isReave ? '#f472b6' : isArtery ? '#ff8fa3' : '#fb923c';
      const wob = Math.sin(now / 42 + px) * 1.4 * scale;

      // Dripping crimson/violet trailing blood-slag beads behind the rift!
      ctx.fillStyle = '#19080c';
      ctx.fillRect(-17 * scale, (-5 + wob * 0.4) * scale, 4.5 * scale, 4 * scale);
      ctx.fillRect(-15 * scale, (3 - wob * 0.4) * scale, 4 * scale, 3.5 * scale);
      ctx.fillStyle = mainCol;
      ctx.fillRect(-16 * scale, (-4 + wob * 0.4) * scale, 3 * scale, 2.5 * scale);
      ctx.fillRect(-14 * scale, (3.8 - wob * 0.4) * scale, 2.6 * scale, 2.2 * scale);

      // Heavy jagged obsidian-black triple-fang outer silhouette
      ctx.fillStyle = '#18070b';
      ctx.beginPath();
      ctx.moveTo(15 * scale, 0);
      ctx.lineTo(4 * scale, -14 * scale);
      ctx.lineTo(1 * scale, -7 * scale);
      ctx.lineTo(-10 * scale, -13 * scale);
      ctx.lineTo(-6 * scale, -3.5 * scale);
      ctx.lineTo(-13 * scale, 0);
      ctx.lineTo(-6 * scale, 3.5 * scale);
      ctx.lineTo(-10 * scale, 13 * scale);
      ctx.lineTo(1 * scale, 7 * scale);
      ctx.lineTo(4 * scale, 14 * scale);
      ctx.closePath();
      ctx.fill();

      // Blazing jagged blood-crimson / magenta-scythe inner fangs
      ctx.fillStyle = mainCol;
      ctx.beginPath();
      ctx.moveTo(12.5 * scale, 0);
      ctx.lineTo(3.5 * scale, -11.5 * scale);
      ctx.lineTo(0.8 * scale, -5.2 * scale);
      ctx.lineTo(-7.5 * scale, -9.8 * scale);
      ctx.lineTo(-3.8 * scale, -2.5 * scale);
      ctx.lineTo(-9.5 * scale, 0);
      ctx.lineTo(-3.8 * scale, 2.5 * scale);
      ctx.lineTo(-7.5 * scale, 9.8 * scale);
      ctx.lineTo(0.8 * scale, 5.2 * scale);
      ctx.lineTo(3.5 * scale, 11.5 * scale);
      ctx.closePath();
      ctx.fill();

      // Hot razor tearing core streak
      ctx.fillStyle = hiCol;
      ctx.beginPath();
      ctx.moveTo(10.5 * scale, 0);
      ctx.lineTo(2.5 * scale, -6.5 * scale);
      ctx.lineTo(-2 * scale, 0);
      ctx.lineTo(2.5 * scale, 6.5 * scale);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-1 * scale, -1.3 * scale, 9.5 * scale, 2.6 * scale);

      if (isArtery) {
        // Artery mutator: extra serrated arterial barb spikes flaring off the jaws!
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(4 * scale, -13 * scale, 2.5 * scale, 2.5 * scale);
        ctx.fillRect(4 * scale, 10.5 * scale, 2.5 * scale, 2.5 * scale);
      } else if (isReave) {
        // Reave mutator: hooked violet soul-harvest sparks swirling behind!
        ctx.fillStyle = '#f9a8d4';
        ctx.fillRect(-11 * scale, -12 * scale, 3 * scale, 3 * scale);
        ctx.fillRect(-11 * scale, 9 * scale, 3 * scale, 3 * scale);
      }
    } else if (proj.spellId === 'cryo_shatter_lance' || proj.spellId === 'basic_cryo_lance') {
      // Cryomancer Permafrost Icicle Spear: razor-sharp faceted glacier lance with crystalline side barbs & frost wake!
      ctx.rotate(ang);
      const isSplit = proj.mutatorId === 'cryo_mut_lance_split';
      const isPerma = proj.mutatorId === 'cryo_mut_lance_permafrost';
      const iceOuter = isPerma ? '#38bdf8' : isSplit ? '#67e8f9' : '#7dd3fc';
      const iceRim = isPerma ? '#a5f3fc' : '#e0f2fe';
      // Trailing frost-shard wake behind the lance
      for (let k = 0; k < 3; k++) {
        const tx = -(12 + k * 4.5) * scale;
        const ty = (k % 2 === 0 ? -1 : 1) * (1.8 + k * 0.7) * scale;
        ctx.fillStyle = k === 0 ? '#ffffff' : iceOuter;
        ctx.fillRect(tx - 1.5 * scale, ty - 1.2 * scale, 3 * scale, 2.4 * scale);
      }
      // Crisp dark arctic outline silhouette
      ctx.fillStyle = '#0c1c2e';
      ctx.beginPath();
      ctx.moveTo(15.5 * scale, 0);
      ctx.lineTo(3 * scale, -5.2 * scale);
      ctx.lineTo(-1 * scale, -2.6 * scale);
      ctx.lineTo(-11.5 * scale, -4.4 * scale);
      ctx.lineTo(-7.5 * scale, 0);
      ctx.lineTo(-11.5 * scale, 4.4 * scale);
      ctx.lineTo(-1 * scale, 2.6 * scale);
      ctx.lineTo(3 * scale, 5.2 * scale);
      ctx.closePath();
      ctx.fill();
      // Translucent faceted glacier spear body
      ctx.fillStyle = iceOuter;
      ctx.beginPath();
      ctx.moveTo(13.5 * scale, 0);
      ctx.lineTo(2.8 * scale, -3.7 * scale);
      ctx.lineTo(-1.2 * scale, -1.7 * scale);
      ctx.lineTo(-9.2 * scale, -3.0 * scale);
      ctx.lineTo(-6.0 * scale, 0);
      ctx.lineTo(-9.2 * scale, 3.0 * scale);
      ctx.lineTo(-1.2 * scale, 1.7 * scale);
      ctx.lineTo(2.8 * scale, 3.7 * scale);
      ctx.closePath();
      ctx.fill();
      // Gleaming upper crystal facet + white diamond core spine
      ctx.fillStyle = iceRim;
      ctx.beginPath();
      ctx.moveTo(13.0 * scale, 0);
      ctx.lineTo(2.5 * scale, -2.5 * scale);
      ctx.lineTo(-5.5 * scale, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-4.5 * scale, -1.0 * scale, 14.5 * scale, 2.0 * scale);
    } else if (proj.style === 'bolt') {
      ctx.rotate(ang);
      const isInferno =
        proj.mutatorId === 'wz_mut_bolt_inferno' ||
        proj.spellId === 'basic_pyro_flare' ||
        proj.spellId === 'basic_wizard_firebolt';
      const isTwin = proj.mutatorId === 'wz_mut_bolt_twin';
      const wingCol = isInferno ? '#f97316' : isTwin ? '#a78bfa' : proj.color;
      const coreCol = isInferno ? '#fef08a' : isTwin ? '#e0f2fe' : '#bae6fd';
      const sparkCol = isInferno ? '#fb923c' : isTwin ? '#c084fc' : '#7dd3fc';
      // Flickering trailing starlight / ember sparks
      const phase = Math.sin(now / 55);
      ctx.fillStyle = sparkCol;
      ctx.fillRect((-13 - phase * 2) * scale, -2.8 * scale, 2.8 * scale, 2.2 * scale);
      ctx.fillRect((-15 + phase * 2) * scale, 1.2 * scale, 2.4 * scale, 2.0 * scale);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect((-11.5) * scale, -0.9 * scale, 3.2 * scale, 1.8 * scale);
      // Dark astral outline with swept rune-fins
      ctx.fillStyle = isInferno ? '#240f08' : '#10182b';
      ctx.beginPath();
      ctx.moveTo(14 * scale, 0);
      ctx.lineTo(2 * scale, -5.6 * scale);
      ctx.lineTo(-3 * scale, -3.2 * scale);
      ctx.lineTo(-10.5 * scale, -5.4 * scale);
      ctx.lineTo(-6.2 * scale, 0);
      ctx.lineTo(-10.5 * scale, 5.4 * scale);
      ctx.lineTo(-3 * scale, 3.2 * scale);
      ctx.lineTo(2 * scale, 5.6 * scale);
      ctx.closePath();
      ctx.fill();
      // Vibrant swept arcane/solar wings
      ctx.fillStyle = wingCol;
      ctx.beginPath();
      ctx.moveTo(12 * scale, 0);
      ctx.lineTo(1.8 * scale, -4.1 * scale);
      ctx.lineTo(-2.5 * scale, -2.0 * scale);
      ctx.lineTo(-8.5 * scale, -3.8 * scale);
      ctx.lineTo(-4.8 * scale, 0);
      ctx.lineTo(-8.5 * scale, 3.8 * scale);
      ctx.lineTo(-2.5 * scale, 2.0 * scale);
      ctx.lineTo(1.8 * scale, 4.1 * scale);
      ctx.closePath();
      ctx.fill();
      // Luminous inner star diamond & blazing white lance spine
      ctx.fillStyle = coreCol;
      ctx.beginPath();
      ctx.moveTo(10.5 * scale, 0);
      ctx.lineTo(1.5 * scale, -2.2 * scale);
      ctx.lineTo(-5 * scale, 0);
      ctx.lineTo(1.5 * scale, 2.2 * scale);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-3.5 * scale, -1.1 * scale, 11.5 * scale, 2.2 * scale);
    } else if (proj.style === 'frost_orb') {
      // Spinning 6-Point Crystalline Frost-Star Orb with icy prism halo & sparkling core!
      const isPierce = proj.mutatorId === 'wz_mut_frost_pierce';
      ctx.rotate(now / 105);
      // Crisp dark arctic outline star
      ctx.fillStyle = '#0e2238';
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const rr = (i % 2 === 0 ? 10.6 : 5.4) * scale;
        const vx = Math.cos(a) * rr;
        const vy = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fill();
      // Faceted glacier cyan 6-point frost crystal
      ctx.fillStyle = isPierce ? '#38bdf8' : proj.color;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const rr = (i % 2 === 0 ? 8.8 : 4.2) * scale;
        const vx = Math.cos(a) * rr;
        const vy = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fill();
      // Razor white crystalline inner 6-ray snowflake & diamond hub
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6 * scale;
      for (let s = 0; s < 3; s++) {
        const sa = (s * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(sa) * -6.5 * scale, Math.sin(sa) * -6.5 * scale);
        ctx.lineTo(Math.cos(sa) * 6.5 * scale, Math.sin(sa) * 6.5 * scale);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-2.0 * scale, -2.0 * scale, 4.0 * scale, 4.0 * scale);
    } else if (proj.style === 'dagger') {
      // Goblin Raider's whirling steel Throwing Dagger with leather hilt, gold guard & spin glint!
      ctx.rotate(ang + now / 48);
      ctx.strokeStyle = 'rgba(255, 224, 166, 0.45)';
      ctx.lineWidth = 1.6 * scale;
      ctx.beginPath();
      ctx.arc(0, 0, 9.2 * scale, 0.4, 2.1);
      ctx.stroke();
      // Dark outline silhouette
      ctx.fillStyle = '#1c1512';
      ctx.beginPath();
      ctx.moveTo(11 * scale, 0);
      ctx.lineTo(1 * scale, -3.8 * scale);
      ctx.lineTo(-9 * scale, -2.5 * scale);
      ctx.lineTo(-9 * scale, 2.5 * scale);
      ctx.lineTo(1 * scale, 3.8 * scale);
      ctx.closePath();
      ctx.fill();
      // Gleaming tapered steel blade
      ctx.fillStyle = '#cfd9e6';
      ctx.beginPath();
      ctx.moveTo(9.5 * scale, 0);
      ctx.lineTo(-1 * scale, -2.5 * scale);
      ctx.lineTo(-1 * scale, 2.5 * scale);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(9.2 * scale, 0);
      ctx.lineTo(0, -1.8 * scale);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      // Golden crossguard & leather-wrapped handle
      ctx.fillStyle = '#e8b84b';
      ctx.fillRect(-2.8 * scale, -3.6 * scale, 2.2 * scale, 7.2 * scale);
      ctx.fillStyle = '#6e4124';
      ctx.fillRect(-8 * scale, -1.5 * scale, 5.2 * scale, 3 * scale);
    } else if (proj.style === 'bone') {
      // Bone Archer's Cursed Bone Arrow: bleached ivory shaft, jagged bone broadhead & glowing violet fletching!
      ctx.rotate(ang);
      ctx.fillStyle = '#1a1224';
      ctx.fillRect(-11.5 * scale, -2.4 * scale, 21 * scale, 4.8 * scale);
      // Bleached bone shaft
      ctx.fillStyle = '#efe7d6';
      ctx.fillRect(-10 * scale, -1.3 * scale, 16.5 * scale, 2.6 * scale);
      // Glowing necrotic violet fletching
      ctx.fillStyle = proj.color;
      ctx.fillRect(-11.5 * scale, -3.8 * scale, 5.5 * scale, 2.2 * scale);
      ctx.fillRect(-11.5 * scale, 1.6 * scale, 5.5 * scale, 2.2 * scale);
      // Jagged ivory bone tip
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(11.5 * scale, 0);
      ctx.lineTo(4.5 * scale, -4.2 * scale);
      ctx.lineTo(6.2 * scale, 0);
      ctx.lineTo(4.5 * scale, 4.2 * scale);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#1a1224';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (proj.style === 'venom') {
      ctx.rotate(ang);
      ctx.fillStyle = '#200f29';
      ctx.beginPath();
      ctx.ellipse(0, 0, 8 * scale, 4.8 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = proj.color;
      ctx.beginPath();
      ctx.ellipse(0.5 * scale, 0, 6.5 * scale, 3.5 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8d6ff';
      ctx.beginPath();
      ctx.arc(2.5 * scale, -0.5 * scale, 1.8 * scale, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Runic crimson / molten boss orbs — super crisp dark-outlined high-contrast bullets with rotating inner rune ring!
      const r = Math.max(5.8, proj.radius * ts * 0.42);
      ctx.fillStyle = '#191112';
      ctx.beginPath();
      ctx.arc(0, 0, r + 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = proj.color;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.rotate(now / 110);
      ctx.strokeStyle = 'rgba(255, 224, 130, 0.72)';
      ctx.lineWidth = 1.3;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-r * 0.22, -r * 0.22, r * 0.36, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private getTileAt(x: number, y: number): TileType {
    if (!this.map) return 'stone';
    const ix = Math.max(0, Math.min(this.map.width - 1, Math.floor(x)));
    const iy = Math.max(0, Math.min(this.map.height - 1, Math.floor(y)));
    return this.map.tiles[iy]?.[ix] ?? 'stone';
  }

  private drawShadow(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number): void {
    // Crisp 16-bit pixel-stepped drop shadow for airborne/hovering monsters, wizards, mounts & leaps
    const pxU = Math.max(2, Math.round(this.tileSize / 24));
    const halfW = Math.max(pxU * 2, Math.round(rx * 0.96));
    const fullW = halfW * 2;
    const x0 = Math.round(cx - halfW + pxU * 0.5);
    const y0 = Math.round(cy - pxU);
    // Soft outer stepped pixel ellipse
    ctx.fillStyle = 'rgba(14, 12, 9, 0.16)';
    ctx.fillRect(x0 + pxU, y0, Math.max(pxU * 2, fullW - pxU * 2), pxU * 3);
    ctx.fillRect(x0, y0 + pxU, fullW, pxU);
    // Darker inner core directly beneath hovering body
    const coreW = Math.max(pxU * 2, Math.round(fullW * 0.68));
    const coreX = Math.round(cx - coreW / 2 + pxU * 0.35);
    ctx.fillStyle = 'rgba(12, 10, 8, 0.30)';
    ctx.fillRect(coreX, y0 + pxU, coreW, pxU);
  }

  /**
   * Crisp native-pixel 3-tier tapered elliptical contact shadow for heroes, NPCs, pets, monsters,
   * trees & solid props. Anchors soles/bases flush to ground with warm southeast daylight falloff.
   */
  private drawGroundedContactShadow(
    ctx: CanvasRenderingContext2D,
    cx: number,
    groundY: number,
    halfW: number,
    softSpread = 1
  ): void {
    const pxU = Math.max(2, Math.round(this.tileSize / 24));
    const rx = Math.max(pxU * 2, Math.round(halfW));
    const y0 = Math.round(groundY - pxU * 0.6);
    const mainW = Math.max(pxU * 4, Math.round(rx * 1.92));
    const xLeft = Math.round(cx - mainW * 0.46);
    const inset = Math.min(pxU * 2, Math.max(pxU, Math.round(mainW * 0.16)));
    const coreW = Math.max(pxU * 2, mainW - inset * 2);
    const lowerW = Math.max(pxU * 3, mainW - inset);
    const tailH = Math.max(1, Math.round(pxU * (softSpread > 1.05 ? 1.0 : 0.85)));

    // 1. Soft tapered outer penumbra stepping gently east-southeast
    ctx.fillStyle = 'rgba(16, 13, 10, 0.12)';
    ctx.fillRect(xLeft + pxU, y0 - Math.max(1, Math.round(pxU * 0.5)), Math.max(pxU * 2, mainW - pxU * 2), pxU);
    ctx.fillRect(xLeft + pxU, y0 + pxU, lowerW, tailH);
    // 2. Main directional contact shadow body with rounded pixel ends
    ctx.fillStyle = 'rgba(18, 14, 10, 0.22)';
    ctx.fillRect(xLeft, y0, mainW, pxU);
    ctx.fillRect(xLeft + Math.round(inset * 0.5) + pxU, y0 + pxU, Math.max(pxU * 2, coreW), Math.max(1, Math.round(pxU * 0.65)));
    // 3. Tight dark ambient-occlusion contact crease right where feet/base touch the earth
    ctx.fillStyle = 'rgba(16, 11, 8, 0.34)';
    ctx.fillRect(xLeft + inset, y0, coreW, Math.max(2, Math.round(pxU * 0.85)));
  }

  /**
   * Painterly pixel-stepped dappled forest canopy shade cast slightly southeast beneath
   * scenic and harvestable trees, with subtle sunlit leaf-gap flecks on the turf.
   */
  private drawDappledCanopyShade(
    ctx: CanvasRenderingContext2D,
    cx: number,
    groundY: number,
    canopyW: number,
    seed: number
  ): void {
    const shU = Math.max(2, Math.round(this.tileSize / 24));
    const shW = Math.round(canopyW * 0.76);
    const shX = Math.round(cx + shU * 1.4 - shW / 2);
    const innerW = Math.round(shW * 0.68);
    const innerX = Math.round(shX + (shW - innerW) / 2);
    // Outer soft forest canopy pool (stepped pixel silhouette, zero blurry ovals)
    ctx.fillStyle = 'rgba(14, 30, 18, 0.12)';
    ctx.fillRect(shX + shU * 2, groundY - shU * 2, Math.max(shU * 3, shW - shU * 4), shU * 4);
    ctx.fillRect(shX + shU, groundY - shU * 1.5, Math.max(shU * 4, shW - shU * 2), shU * 3);
    ctx.fillRect(shX, groundY - shU, shW, shU * 2);
    // Slightly richer under-crown core
    ctx.fillStyle = 'rgba(12, 26, 15, 0.08)';
    ctx.fillRect(innerX, groundY - shU, innerW, shU * 2);
    // Warm sunlit leaf-chink flecks filtering through the boughs
    const shiftA = ((seed * 17) & 3) - 1;
    const shiftB = ((seed * 31) & 3) - 1;
    ctx.fillStyle = 'rgba(240, 245, 185, 0.10)';
    ctx.fillRect(shX + Math.round(shW * 0.28) + shiftA * shU, groundY - shU, shU * 2, shU);
    ctx.fillRect(shX + Math.round(shW * 0.62) + shiftB * shU, groundY, shU * 2, shU);
  }

  /**
   * Subtle foreground terrain pixels (grass tufts on grass, dirt/stone/sand/snow grit on bare ground)
   * overlapping the bottom-left and bottom-right corners of grounded objects so they look embedded IN the earth!
   */
  private drawGroundEmbeddingDetail(
    ctx: CanvasRenderingContext2D,
    cx: number,
    groundY: number,
    halfW: number,
    tile: TileType,
    seed: number
  ): void {
    if (tile === 'water' || tile === 'bridge' || tile === 'fountain') return;
    if (tile === 'grass') {
      this.drawGrassFootTufts(ctx, cx, groundY - 0.5, seed, Math.max(0.65, halfW / (this.tileSize * 0.34)));
      return;
    }
    const pxU = Math.max(2, Math.round(this.tileSize / 22));
    const spread = Math.max(4, Math.round(halfW * 0.86));
    let darkColor: string;
    let hiColor: string;
    if (tile === 'path') {
      darkColor = '#4d3622';
      hiColor = '#785738';
    } else if (tile === 'sand') {
      darkColor = '#9c7c42';
      hiColor = '#d9bc7a';
    } else if (tile === 'snow' || tile === 'ice') {
      darkColor = '#94a3b8';
      hiColor = '#e2e8f0';
    } else if (tile === 'floor_crypt' || tile === 'floor_sanctum') {
      darkColor = '#272530';
      hiColor = '#454154';
    } else {
      // stone / quarry flagstones
      darkColor = '#3f3a36';
      hiColor = '#6e6862';
    }
    // Left & right embedded earth/gravel rim flecks overlapping the bottom corner pixels
    const lx = Math.round(cx - spread);
    const rx0 = Math.round(cx + spread - pxU);
    const by = Math.round(groundY - pxU * 0.7);
    ctx.fillStyle = darkColor;
    ctx.fillRect(lx, by, pxU * 2, pxU);
    ctx.fillRect(rx0 - pxU, by + 0.5, pxU * 2, pxU);
    ctx.fillStyle = hiColor;
    ctx.fillRect(lx + 1, by - 1, pxU, Math.max(1, pxU - 1));
    ctx.fillRect(rx0, by - 0.5, pxU, Math.max(1, pxU - 1));
    // Optional tiny center grit fleck seeded deterministically per tile
    if (Math.abs(Math.sin(seed * 3.7)) > 0.35) {
      const mx = Math.round(cx + Math.sin(seed * 1.9) * spread * 0.45);
      ctx.fillRect(mx, Math.round(groundY - pxU * 0.4), pxU, Math.max(1, pxU - 1));
    }
  }

  /**
   * Draws 3 tiny foreground pixel grass blades brushing the very bottom edge of boots or a crawling slime's base
   * when standing on meadow grass, visually embedding entities IN the terrain instead of pasted on top of it!
   */
  private drawGrassFootTufts(
    ctx: CanvasRenderingContext2D,
    cx: number,
    groundY: number,
    seed: number,
    widthScale = 1
  ): void {
    const pxU = Math.max(1.5, Math.round(this.tileSize / 24));
    const spread = Math.round(this.tileSize * 0.24 * widthScale);
    const midOff = Math.round(Math.sin(seed * 2.1) * 0.5 * spread);
    const bx0 = Math.round(cx - spread);
    const by0 = Math.round(groundY - pxU * 0.5);
    const bx1 = Math.round(cx + midOff);
    const by1 = Math.round(groundY);
    const bx2 = Math.round(cx + spread);
    const hSide = pxU * 2;
    const hMid = pxU * 2.5;
    const tipH = pxU * 1.4;
    const halfPx = pxU * 0.5;
    // Batch all 3 dark stems, then all 3 sunlit tips (2 fillStyle assignments total instead of 6!)
    ctx.fillStyle = '#255c24';
    ctx.fillRect(bx0, by0 - hSide, pxU, hSide);
    ctx.fillRect(bx1, by1 - hMid, pxU, hMid);
    ctx.fillRect(bx2, by0 - hSide, pxU, hSide);
    ctx.fillStyle = '#4e9e42';
    ctx.fillRect(bx0 - halfPx, by0 - hSide - halfPx, pxU, tipH);
    ctx.fillRect(bx1 + halfPx, by1 - hMid - halfPx, pxU, tipH);
    ctx.fillRect(bx2 + halfPx, by0 - hSide - halfPx, pxU, tipH);
  }

  /**
   * Renders a tiny 16-bit pixel-art biome-themed roadside signpost beside a zone portal:
   * - wood: classic weathered cedar/oak (Valenhold, Meadows, Whisperwood)
   * - driftwood: silvered dock timber with nautical rope coils (Mirrorlake Shores)
   * - bone: ivory femur shaft, mini skull finial, crimson leather binding & bone plaque (Ashen Ruins & Crypts)
   * - ice: faceted glacial ice spire, snowdrift mound & hanging icicles (Frostpeak Summit)
   * - stone: chiseled granite pillar with forged iron brackets & copper rivets (Ironpeak Quarry)
   * - sandstone: carved desert obelisk with pyramidion cap & turquoise inlay (Sunscorched Dunes)
   * - starlight: moonlit silver column with golden star finial & astral indigo tablet (Starlight Cove & Sanctums)
   */
  private drawPortalSignpost(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    ts: number,
    direction: 'north' | 'south' | 'east' | 'west',
    theme: SignpostTheme,
    portal: PortalState,
    isLocked: boolean,
    isSelected: boolean,
    distTiles: number,
    now: number
  ): void {
    const bx = Math.round(x);
    const by = Math.round(y);
    const u = Math.max(1.5, ts / 26);
    const r = (n: number) => Math.round(n * u);
    const zoneDef = WORLD_MAP_ZONE_MAP[portal.targetZoneId];
    const accent = isLocked ? '#f59e0b' : (zoneDef?.accentColor ?? '#facc15');

    const palettes: Record<
      SignpostTheme,
      {
        outline: string;
        postLight: string;
        postDark: string;
        postTop: string;
        boardFace: string;
        boardTop: string;
        boardBottom: string;
        etch: string;
        chevron: string;
        selectGlow: string;
        glintRgb: string;
      }
    > = {
      wood: {
        outline: '#24140a',
        postLight: '#8b572e',
        postDark: '#653a1b',
        postTop: '#a87042',
        boardFace: '#c89253',
        boardTop: '#e5bc82',
        boardBottom: '#976430',
        etch: '#513016',
        chevron: '#3b210e',
        selectGlow: '#facc15',
        glintRgb: '255, 250, 214'
      },
      driftwood: {
        outline: '#1c2a35',
        postLight: '#8e9ea8',
        postDark: '#60707c',
        postTop: '#b7c6d0',
        boardFace: '#b6c3cc',
        boardTop: '#e0eaf0',
        boardBottom: '#788a97',
        etch: '#374754',
        chevron: '#25333f',
        selectGlow: '#7dd3fc',
        glintRgb: '224, 246, 255'
      },
      bone: {
        outline: '#1e151a',
        postLight: '#f1eadc',
        postDark: '#c6b89e',
        postTop: '#fffdf7',
        boardFace: '#e8dfd0',
        boardTop: '#fbf8f0',
        boardBottom: '#b3a287',
        etch: '#3f2e32',
        chevron: '#2d1e22',
        selectGlow: '#fca5a5',
        glintRgb: '255, 245, 232'
      },
      ice: {
        outline: '#123a5c',
        postLight: '#c8f1ff',
        postDark: '#3c9fd6',
        postTop: '#f0fbff',
        boardFace: '#7ed5fa',
        boardTop: '#ecfbff',
        boardBottom: '#3393cc',
        etch: '#174d78',
        chevron: '#123d61',
        selectGlow: '#7dd3fc',
        glintRgb: '232, 251, 255'
      },
      stone: {
        outline: '#1b1f28',
        postLight: '#949ca9',
        postDark: '#5b6372',
        postTop: '#c4cbd6',
        boardFace: '#9ba3b2',
        boardTop: '#d7dde6',
        boardBottom: '#616978',
        etch: '#252a34',
        chevron: '#1c2029',
        selectGlow: '#fb923c',
        glintRgb: '255, 236, 198'
      },
      sandstone: {
        outline: '#361d0b',
        postLight: '#e5ad5b',
        postDark: '#b4752e',
        postTop: '#fae0a6',
        boardFace: '#e8b86d',
        boardTop: '#fce5b2',
        boardBottom: '#b57830',
        etch: '#5c3312',
        chevron: '#44240b',
        selectGlow: '#fde047',
        glintRgb: '255, 247, 206'
      },
      starlight: {
        outline: '#1d1533',
        postLight: '#dde4f2',
        postDark: '#8c99b8',
        postTop: '#f8fafc',
        boardFace: '#56458a',
        boardTop: '#a68fe8',
        boardBottom: '#34265e',
        etch: '#ede9fe',
        chevron: '#fde047',
        selectGlow: '#c084fc',
        glintRgb: '245, 235, 255'
      },
      obsidian: {
        outline: '#14080a',
        postLight: '#4a3a40',
        postDark: '#261d21',
        postTop: '#f97316',
        boardFace: '#2e2428',
        boardTop: '#fb923c',
        boardBottom: '#1a1215',
        etch: '#fde047',
        chevron: '#ef4444',
        selectGlow: '#f97316',
        glintRgb: '254, 215, 170'
      }
    };

    const pal = palettes[theme];

    ctx.save();

    // Subtle ground shadow + active selection ring
    this.drawShadow(ctx, bx, by + r(0.35), ts * 0.18);
    if (isSelected) {
      const pulse = 0.72 + 0.24 * Math.sin(now / 180);
      ctx.strokeStyle = pal.selectGlow;
      ctx.globalAlpha = pulse;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(bx, by + r(0.35), ts * 0.26, ts * 0.12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // 1. Biome-themed ground base anchor
    if (theme === 'ice') {
      // Drifted snow pillow piled around the frozen ice spire
      ctx.fillStyle = '#1b476e';
      ctx.fillRect(bx - r(3.2), by - r(1.3), r(6.4), r(1.9));
      ctx.fillStyle = '#9fd7f8';
      ctx.fillRect(bx - r(2.8), by - r(1.1), r(5.6), r(1.3));
      ctx.fillStyle = '#edf9ff';
      ctx.fillRect(bx - r(2.2), by - r(1.4), r(4.2), r(1.0));
    } else if (theme === 'bone') {
      // Scorched dark ash pile + bone femur base knuckles + scattered splinter
      ctx.fillStyle = '#251d21';
      ctx.fillRect(bx - r(3.0), by - r(1.1), r(6.0), r(1.5));
      ctx.fillStyle = pal.outline;
      ctx.fillRect(bx - r(2.4), by - r(2.0), r(4.8), r(1.8));
      ctx.fillStyle = pal.postLight;
      ctx.fillRect(bx - r(1.9), by - r(1.6), r(1.5), r(1.0));
      ctx.fillStyle = pal.postDark;
      ctx.fillRect(bx + r(0.4), by - r(1.6), r(1.5), r(1.0));
      // Tiny bone shard on the ground
      ctx.fillStyle = '#d9cfb9';
      ctx.fillRect(bx + r(2.3), by - r(0.6), r(1.3), r(0.6));
    } else if (theme === 'sandstone') {
      // Sculpted warm desert sand mound
      ctx.fillStyle = '#7c4c1b';
      ctx.fillRect(bx - r(3.0), by - r(1.0), r(6.0), r(1.5));
      ctx.fillStyle = '#d89a48';
      ctx.fillRect(bx - r(2.6), by - r(1.2), r(5.2), r(1.3));
      ctx.fillStyle = '#f5cf84';
      ctx.fillRect(bx - r(1.8), by - r(1.4), r(3.4), r(0.8));
    } else if (theme === 'stone') {
      // Quarry slate rubble with a tiny copper ore fleck
      ctx.fillStyle = '#242933';
      ctx.fillRect(bx - r(2.8), by - r(1.2), r(5.6), r(1.6));
      ctx.fillStyle = '#6b7280';
      ctx.fillRect(bx - r(2.3), by - r(1.0), r(2.0), r(1.0));
      ctx.fillRect(bx + r(0.5), by - r(0.9), r(1.8), r(0.9));
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(bx - r(1.6), by - r(0.7), r(0.8), r(0.6));
    } else if (theme === 'starlight') {
      // Moonstone plinth base
      ctx.fillStyle = '#251a40';
      ctx.fillRect(bx - r(2.8), by - r(1.3), r(5.6), r(1.7));
      ctx.fillStyle = '#8b7cb8';
      ctx.fillRect(bx - r(2.3), by - r(1.1), r(4.6), r(1.1));
      ctx.fillStyle = '#e6c267';
      ctx.fillRect(bx - r(2.1), by - r(1.2), r(4.2), r(0.5));
    } else if (theme === 'driftwood') {
      // Smooth river pebbles & subtle aqua spray fleck
      ctx.fillStyle = '#26343f';
      ctx.fillRect(bx - r(2.4), by - r(1.1), r(4.8), r(1.5));
      ctx.fillStyle = '#6f8290';
      ctx.fillRect(bx - r(1.9), by - r(0.9), r(1.6), r(0.9));
      ctx.fillRect(bx + r(0.5), by - r(0.8), r(1.4), r(0.8));
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(bx + r(1.8), by - r(0.5), r(0.9), r(0.5));
    } else {
      // Classic wood mossy stone pebbles
      ctx.fillStyle = '#3b2b1d';
      ctx.fillRect(bx - r(2.2), by - r(1.1), r(4.4), r(1.5));
      ctx.fillStyle = '#73685c';
      ctx.fillRect(bx - r(1.8), by - r(0.9), r(1.4), r(0.9));
      ctx.fillRect(bx + r(0.7), by - r(0.8), r(1.1), r(0.8));
    }

    // 2. Vertical biome-themed post shaft
    ctx.fillStyle = pal.outline;
    ctx.fillRect(bx - r(1.5), by - r(11.6), r(3.0), r(11.2));
    ctx.fillStyle = pal.postLight;
    ctx.fillRect(bx - r(0.9), by - r(11.0), r(1.0), r(10.1));
    ctx.fillStyle = pal.postDark;
    ctx.fillRect(bx + r(0.1), by - r(11.0), r(0.8), r(10.1));
    ctx.fillStyle = pal.postTop;
    ctx.fillRect(bx - r(0.9), by - r(11.0), r(1.8), r(0.8));

    // Biome shaft details below board (nautical rope coil / iron collar / turquoise band)
    if (theme === 'driftwood') {
      ctx.fillStyle = '#8f6224';
      ctx.fillRect(bx - r(1.5), by - r(4.9), r(3.0), r(1.5));
      ctx.fillStyle = '#d9a757';
      ctx.fillRect(bx - r(1.2), by - r(4.7), r(2.4), r(0.6));
      ctx.fillRect(bx - r(1.2), by - r(3.9), r(2.4), r(0.5));
    } else if (theme === 'stone') {
      ctx.fillStyle = '#313745';
      ctx.fillRect(bx - r(1.6), by - r(4.5), r(3.2), r(1.4));
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(bx - r(0.4), by - r(4.1), r(0.9), r(0.7));
    } else if (theme === 'sandstone') {
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(bx - r(1.2), by - r(4.3), r(2.4), r(1.1));
      ctx.fillStyle = '#2dd4bf';
      ctx.fillRect(bx - r(0.9), by - r(4.1), r(1.8), r(0.7));
    } else if (theme === 'ice') {
      // Bright crystalline vertical ice edge highlight
      ctx.fillStyle = '#f0fbff';
      ctx.fillRect(bx - r(0.9), by - r(11.0), r(0.6), r(9.5));
    }

    // 3. Sign board geometry (directional arrow for E/W, compact beveled tablet for N/S)
    const boardTop = by - r(10.2);
    const boardH = r(5.2);
    let boardLeftX = bx - r(5.4);
    let boardRightX = bx + r(5.4);

    if (isSelected) {
      const signGlow = this.getGlowSprite(`sign:${pal.selectGlow}`, [
        [0, `${pal.selectGlow}66`],
        [1, `${pal.selectGlow}00`]
      ]);
      ctx.drawImage(signGlow, bx - r(11), boardTop - r(5.5), r(22), boardH + r(11));
    }

    if (direction === 'east' || direction === 'west') {
      const dir = direction === 'east' ? 1 : -1;
      const tailX = bx - dir * r(4.2);
      const neckX = bx + dir * r(4.8);
      const tipX = bx + dir * r(7.2);
      const midY = boardTop + Math.round(boardH / 2);
      boardLeftX = Math.min(tailX, neckX);
      boardRightX = Math.max(tailX, neckX);

      // Outline polygon
      ctx.fillStyle = isSelected ? pal.selectGlow : pal.outline;
      ctx.beginPath();
      ctx.moveTo(tailX - dir * r(0.7), boardTop - r(0.7));
      ctx.lineTo(neckX, boardTop - r(0.7));
      ctx.lineTo(tipX + dir * r(0.8), midY);
      ctx.lineTo(neckX, boardTop + boardH + r(0.7));
      ctx.lineTo(tailX - dir * r(0.7), boardTop + boardH + r(0.7));
      ctx.closePath();
      ctx.fill();

      // Primary plank face
      ctx.fillStyle = pal.boardFace;
      ctx.beginPath();
      ctx.moveTo(tailX, boardTop);
      ctx.lineTo(neckX - dir * r(0.3), boardTop);
      ctx.lineTo(tipX - dir * r(0.3), midY);
      ctx.lineTo(neckX - dir * r(0.3), boardTop + boardH);
      ctx.lineTo(tailX, boardTop + boardH);
      ctx.closePath();
      ctx.fill();

      // Top sunlight highlight & lower plank shade
      const leftEdge = Math.min(tailX, neckX - dir * r(0.3));
      const plankW = Math.abs(neckX - dir * r(0.3) - tailX);
      ctx.fillStyle = pal.boardTop;
      ctx.fillRect(leftEdge, boardTop, plankW, r(1.0));
      ctx.fillStyle = pal.boardBottom;
      ctx.fillRect(leftEdge, boardTop + boardH - r(1.0), plankW, r(1.0));

      // Diagonal frost glint across ice plaques
      if (theme === 'ice') {
        ctx.fillStyle = 'rgba(240, 251, 255, 0.72)';
        ctx.fillRect(bx + dir * r(0.8), boardTop + r(0.8), r(1.3), r(1.4));
        ctx.fillRect(bx + dir * r(0.2), boardTop + r(2.2), r(1.1), r(1.4));
      } else if (theme === 'stone') {
        // Forged iron clamp along the tail edge
        const clampX = dir === 1 ? tailX : tailX - r(1.3);
        ctx.fillStyle = '#313745';
        ctx.fillRect(clampX, boardTop, r(1.3), boardH);
      } else if (theme === 'starlight') {
        // Gold corner trim dots
        ctx.fillStyle = '#f4cb66';
        ctx.fillRect(leftEdge, boardTop, r(1.0), r(1.0));
        ctx.fillRect(leftEdge, boardTop + boardH - r(1.0), r(1.0), r(1.0));
      }

      // Tiny carved lettering lines
      ctx.fillStyle = pal.etch;
      ctx.fillRect(bx - r(1.6), boardTop + r(1.8), r(4.2), r(0.8));
      ctx.fillRect(bx - r(1.2), boardTop + r(3.1), r(3.0), r(0.8));

      // Bone crimson leather cross-lashing tying bone plaque to femur shaft
      if (theme === 'bone') {
        ctx.fillStyle = '#6e2121';
        ctx.fillRect(bx - r(0.9), boardTop - r(0.3), r(1.6), boardH + r(0.6));
        ctx.fillStyle = '#a33b3b';
        ctx.fillRect(bx - r(0.5), boardTop + r(0.4), r(0.8), boardH - r(0.8));
      }

      // Tiny zone-color enamel dot/gem near the tail of the sign
      const gemX = bx - dir * r(3.2);
      ctx.fillStyle = pal.outline;
      ctx.fillRect(gemX - r(0.8), midY - r(0.9), r(1.8), r(1.8));
      ctx.fillStyle = accent;
      ctx.fillRect(gemX - r(0.5), midY - r(0.6), r(1.2), r(1.2));
    } else {
      const bw = r(10.8);
      const bl = bx - Math.round(bw / 2);
      boardLeftX = bl;
      boardRightX = bl + bw;

      // Outline (glowing rim when selected)
      ctx.fillStyle = isSelected ? pal.selectGlow : pal.outline;
      ctx.fillRect(bl - r(0.7), boardTop - r(0.7), bw + r(1.4), boardH + r(1.4));

      // Board body + bevels
      ctx.fillStyle = pal.boardFace;
      ctx.fillRect(bl, boardTop, bw, boardH);
      ctx.fillStyle = pal.boardTop;
      ctx.fillRect(bl, boardTop, bw, r(1.0));
      ctx.fillStyle = pal.boardBottom;
      ctx.fillRect(bl, boardTop + boardH - r(1.0), bw, r(1.0));

      // Theme board surface trims
      if (theme === 'ice') {
        ctx.fillStyle = 'rgba(240, 251, 255, 0.72)';
        ctx.fillRect(bl + r(4.6), boardTop + r(0.9), r(1.2), r(1.4));
        ctx.fillRect(bl + r(4.0), boardTop + r(2.3), r(1.0), r(1.3));
      } else if (theme === 'stone') {
        ctx.fillStyle = '#313745';
        ctx.fillRect(bl, boardTop, r(1.0), boardH);
        ctx.fillRect(bl + bw - r(1.0), boardTop, r(1.0), boardH);
      } else if (theme === 'sandstone') {
        ctx.fillStyle = '#2dd4bf';
        ctx.fillRect(bl + r(0.6), boardTop + boardH - r(1.1), bw - r(1.2), r(0.6));
      } else if (theme === 'starlight') {
        ctx.fillStyle = '#f4cb66';
        ctx.fillRect(bl, boardTop, r(1.1), r(1.1));
        ctx.fillRect(bl + bw - r(1.1), boardTop, r(1.1), r(1.1));
        ctx.fillRect(bl, boardTop + boardH - r(1.1), r(1.1), r(1.1));
        ctx.fillRect(bl + bw - r(1.1), boardTop + boardH - r(1.1), r(1.1), r(1.1));
      }

      // Tiny etched lettering beside a crisp N/S chevron
      ctx.fillStyle = pal.etch;
      ctx.fillRect(bl + r(1.7), boardTop + r(1.7), r(3.4), r(0.8));
      ctx.fillRect(bl + r(1.7), boardTop + r(3.0), r(2.6), r(0.8));

      // Directional mini-chevron etched on right side of the board
      const chevX = bl + bw - r(3.1);
      const chevY = boardTop + Math.round(boardH / 2);
      ctx.strokeStyle = pal.chevron;
      ctx.lineWidth = Math.max(1.4, u * 0.85);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      if (direction === 'north') {
        ctx.moveTo(chevX - r(1.3), chevY + r(0.7));
        ctx.lineTo(chevX, chevY - r(0.9));
        ctx.lineTo(chevX + r(1.3), chevY + r(0.7));
      } else {
        ctx.moveTo(chevX - r(1.3), chevY - r(0.7));
        ctx.lineTo(chevX, chevY + r(0.9));
        ctx.lineTo(chevX + r(1.3), chevY - r(0.7));
      }
      ctx.stroke();

      // Tiny zone-color enamel nail/gem on top-left corner of the board
      ctx.fillStyle = accent;
      ctx.fillRect(bl + r(0.7), boardTop + r(0.6), r(1.2), r(1.2));
    }

    // 4. Signature biome finials & hanging accents above/below the board
    if (theme === 'ice') {
      // Pointed glacial crystal crown above board
      ctx.fillStyle = pal.outline;
      ctx.beginPath();
      ctx.moveTo(bx, boardTop - r(3.4));
      ctx.lineTo(bx + r(1.9), boardTop - r(0.5));
      ctx.lineTo(bx - r(1.9), boardTop - r(0.5));
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d8f6ff';
      ctx.beginPath();
      ctx.moveTo(bx, boardTop - r(2.7));
      ctx.lineTo(bx + r(1.2), boardTop - r(0.7));
      ctx.lineTo(bx - r(1.2), boardTop - r(0.7));
      ctx.closePath();
      ctx.fill();

      // 3 jagged hanging icicles dangling beneath the frozen sign board
      const icicleBaseY = boardTop + boardH + r(0.2);
      const icicleOffsets = [
        { ox: boardLeftX + r(1.8), len: r(2.5) },
        { ox: bx + r(2.6), len: r(1.9) },
        { ox: boardRightX - r(1.6), len: r(2.3) }
      ];
      for (const ic of icicleOffsets) {
        ctx.fillStyle = '#184e77';
        ctx.beginPath();
        ctx.moveTo(ic.ox - r(0.9), icicleBaseY);
        ctx.lineTo(ic.ox + r(0.9), icicleBaseY);
        ctx.lineTo(ic.ox, icicleBaseY + ic.len + r(0.5));
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#d8f6ff';
        ctx.beginPath();
        ctx.moveTo(ic.ox - r(0.55), icicleBaseY);
        ctx.lineTo(ic.ox + r(0.55), icicleBaseY);
        ctx.lineTo(ic.ox, icicleBaseY + ic.len);
        ctx.closePath();
        ctx.fill();
      }
    } else if (theme === 'bone') {
      // Mini pixel skull finial perched atop the femur post
      const skullY = boardTop - r(3.5);
      ctx.fillStyle = pal.outline;
      ctx.fillRect(bx - r(2.2), skullY - r(0.4), r(4.4), r(3.4));
      ctx.fillStyle = '#f5efe2';
      ctx.fillRect(bx - r(1.6), skullY, r(3.2), r(2.1));
      ctx.fillStyle = '#d5c8b2';
      ctx.fillRect(bx - r(1.2), skullY + r(1.9), r(2.4), r(0.8));
      // Twin dark eye sockets
      ctx.fillStyle = '#1e151a';
      ctx.fillRect(bx - r(1.2), skullY + r(0.7), r(0.9), r(0.9));
      ctx.fillRect(bx + r(0.3), skullY + r(0.7), r(0.9), r(0.9));
    } else if (theme === 'sandstone') {
      // Stepped sandstone pyramidion cap above the plaque
      ctx.fillStyle = pal.outline;
      ctx.fillRect(bx - r(2.0), boardTop - r(2.0), r(4.0), r(1.4));
      ctx.fillRect(bx - r(1.2), boardTop - r(3.0), r(2.4), r(1.2));
      ctx.fillStyle = '#f6d692';
      ctx.fillRect(bx - r(1.5), boardTop - r(1.7), r(3.0), r(0.9));
      ctx.fillRect(bx - r(0.8), boardTop - r(2.6), r(1.6), r(0.9));
    } else if (theme === 'starlight') {
      // Gleaming golden star diamond finial above the astral tablet
      ctx.fillStyle = pal.outline;
      ctx.fillRect(bx - r(1.5), boardTop - r(3.2), r(3.0), r(2.6));
      ctx.fillStyle = '#fde047';
      ctx.fillRect(bx - r(0.5), boardTop - r(3.0), r(1.0), r(2.2));
      ctx.fillRect(bx - r(1.1), boardTop - r(2.4), r(2.2), r(1.0));
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(bx - r(0.4), boardTop - r(2.3), r(0.8), r(0.8));
    }

    // Subtle tiny glint pixel when player approaches so the signpost quietly invites tapping
    if (distTiles <= 4.8 || isSelected) {
      const glint = 0.45 + 0.55 * Math.sin(now / 320 + portal.x * 1.3);
      ctx.fillStyle = `rgba(${pal.glintRgb}, ${(glint * 0.88).toFixed(3)})`;
      ctx.fillRect(bx - r(0.4), boardTop - r(0.3), r(1.0), r(1.0));
    }

    ctx.restore();
  }

  /**
   * Renders a distinct, grounded 16-bit miniature entrance structure for an enterable
   * overworld micro-lair (Slime Crack fissure, Old Mill Cellar bulkhead, Mossy Tree Hollow,
   * Collapsed Mine Pocket timber shaft, Goblin Raider Hut, Spider Hollow cavern, and
   * Blighted Root Cavern archway).
   */
  private drawLairEntrance(
    ctx: CanvasRenderingContext2D,
    portal: PortalState,
    rect: { minX: number; maxX: number; minY: number; maxY: number },
    ts: number,
    now: number,
    isHovered: boolean
  ): void {
    const cx = Math.round(((rect.minX + rect.maxX) * 0.5) * ts);
    const baseY = Math.round((rect.maxY - 0.08) * ts);
    const pulse = 0.72 + 0.28 * Math.sin(now * 0.004 + portal.x * 1.7);
    const tid = portal.targetZoneId;
    const sceneryAtlas = this.atlas.sceneryAtlas;
    const sprite =
      sceneryAtlas.lairEntrances.get(tid) ?? sceneryAtlas.lairEntrances.get('lair_blight_burrow');
    if (!sprite) return;

    // Exact 32px/tile texel-locked scale (56x48 native pixels -> 1.75 x 1.5 world tiles)
    const drawW = Math.round((sprite.width / 32) * ts);
    const drawH = Math.round((sprite.height / 32) * ts);
    const metrics = getSpriteGroundMetrics(sprite);
    const drawX = Math.round(cx - drawW * 0.5);
    const drawY = Math.round(baseY - metrics.bottomFrac * drawH);
    const baseHalfW = Math.max(Math.round(ts * 0.52), Math.round(drawW * metrics.baseHalfWFrac));
    const pxU = Math.max(1, Math.round(ts / 32));

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    // Crisp grounded directional pixel contact shadow (zero blurry vector oval!)
    this.drawGroundedContactShadow(ctx, cx, baseY, baseHalfW);

    if (isHovered) {
      // Crisp pixel hover underline bracket under threshold
      ctx.fillStyle = 'rgba(254, 240, 138, 0.75)';
      ctx.fillRect(drawX + pxU * 4, baseY, drawW - pxU * 8, pxU * 2);
    }

    ctx.drawImage(sprite, drawX, drawY, drawW, drawH);

    // Subtle crisp native-pixel animated touches matching each lair's theme
    if (tid === 'lair_slime_crack') {
      for (let i = 0; i < 3; i++) {
        const ph = (now * 0.0009 + i * 0.33) % 1;
        const bx = Math.round(cx + (i - 1) * pxU * 3 + Math.sin(now * 0.005 + i) * pxU);
        const by = Math.round(baseY - pxU * 3 - ph * drawH * 0.45);
        ctx.fillStyle = `rgba(187, 247, 208, ${(Math.sin(ph * Math.PI) * 0.92).toFixed(3)})`;
        ctx.fillRect(bx, by, pxU * 2, pxU * 2);
      }
    } else if (tid === 'lair_mill_cellar') {
      // Warm cellar hearth crack flicker & lantern catchlight
      ctx.fillStyle = `rgba(251, 191, 36, ${(0.55 * pulse).toFixed(3)})`;
      ctx.fillRect(drawX + Math.round(25 * (drawW / 56)), drawY + Math.round(18 * (drawH / 48)), pxU * 2, Math.round(17 * (drawH / 48)));
      if (pulse > 0.78) {
        ctx.fillStyle = 'rgba(255, 251, 235, 0.9)';
        ctx.fillRect(drawX + Math.round(47 * (drawW / 56)), drawY + Math.round(18 * (drawH / 48)), pxU * 2, pxU * 2);
      }
    } else if (tid === 'lair_whisper_hollow') {
      // Warm golden firefly gleam peeking from inside the hollow oak doorway
      ctx.fillStyle = `rgba(251, 191, 36, ${(0.42 * pulse).toFixed(3)})`;
      ctx.fillRect(cx - pxU * 3, baseY - pxU * 10, pxU * 6, pxU * 6);
      ctx.fillStyle = `rgba(254, 240, 138, ${(0.72 * pulse).toFixed(3)})`;
      ctx.fillRect(cx - pxU, baseY - pxU * 8, pxU * 2, pxU * 2);
    } else if (tid === 'lair_prospector_shaft') {
      // Gentle swaying oil lantern hanging from the top timber lintel
      const swingPx = Math.round(Math.sin(now * 0.0032) * pxU);
      const lx = drawX + Math.round(33 * (drawW / 56)) + swingPx;
      const ly = drawY + Math.round(20 * (drawH / 48));
      ctx.fillStyle = '#291509';
      ctx.fillRect(lx, ly - pxU * 2, pxU, pxU * 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(lx - pxU, ly, pxU * 3, pxU * 4);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(lx, ly + pxU, pxU, pxU * 2);
    } else if (tid === 'lair_goblin_hut') {
      // Cozy firelit doorway flicker & rising crisp pixel chimney smoke puffs
      ctx.fillStyle = `rgba(251, 146, 60, ${(0.52 * pulse).toFixed(3)})`;
      ctx.fillRect(drawX + Math.round(23 * (drawW / 56)), drawY + Math.round(33 * (drawH / 48)), Math.round(10 * (drawW / 56)), Math.round(11 * (drawH / 48)));
      const chimX = drawX + Math.round(40 * (drawW / 56));
      const chimY = drawY + Math.round(4 * (drawH / 48));
      for (let i = 0; i < 3; i++) {
        const ph = (now * 0.00055 + i * 0.33) % 1;
        const sx = Math.round(chimX + Math.sin(now * 0.002 + i * 2) * pxU * 2 + ph * pxU * 4);
        const sy = Math.round(chimY - ph * pxU * 11);
        const puff = pxU * (ph > 0.5 ? 3 : 2);
        ctx.fillStyle = `rgba(214, 211, 209, ${(Math.sin(ph * Math.PI) * 0.45).toFixed(3)})`;
        ctx.fillRect(sx, sy, puff, puff);
      }
    } else if (tid === 'lair_spider_hollow') {
      // Twin crisp pixel crimson spider eyes glinting inside the shadowed cavern mouth
      ctx.fillStyle = `rgba(248, 113, 113, ${(0.55 + 0.45 * pulse).toFixed(3)})`;
      ctx.fillRect(cx - pxU * 3, baseY - pxU * 10, pxU * 2, pxU * 2);
      ctx.fillRect(cx + pxU, baseY - pxU * 10, pxU * 2, pxU * 2);
    } else {
      // Bioluminescent rising pixel spore motes drifting out of the root cavern
      for (let i = 0; i < 3; i++) {
        const ph = (now * 0.00075 + i * 0.33) % 1;
        const sx = Math.round(cx + (i - 1) * pxU * 4 + Math.sin(now * 0.004 + i) * pxU * 2);
        const sy = Math.round(baseY - pxU * 4 - ph * drawH * 0.5);
        ctx.fillStyle =
          i % 2 === 0
            ? `rgba(216, 180, 254, ${(Math.sin(ph * Math.PI) * 0.9).toFixed(3)})`
            : `rgba(110, 231, 183, ${(Math.sin(ph * Math.PI) * 0.9).toFixed(3)})`;
        ctx.fillRect(sx, sy, pxU * 2, pxU * 2);
      }
    }

    ctx.restore();
  }

  /**
   * Renders a compact, tappable material-themed 16-bit signpost right outside an outdoor
   * building doorway. Shares the exact silhouette, proportions, and etched-line look of
   * roadside zone signposts (no images/icons on the board), styled in each building's
   * signature architectural material (marble & gold, forged iron, moonstone, rosewood,
   * mossy cedar, limestone, fortress granite, rustic oak, etc.).
   */
  private drawBuildingSignpost(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    ts: number,
    portal: PortalState,
    isSelected: boolean,
    distTiles: number,
    now: number
  ): void {
    const bx = Math.round(x);
    const by = Math.round(y);
    const u = Math.max(1.5, ts / 26);
    const r = (n: number) => Math.round(n * u);

    type BuildingMaterial =
      | 'marble'
      | 'iron'
      | 'guild_oak'
      | 'ash_sage'
      | 'moonstone'
      | 'mossy_cedar'
      | 'oak'
      | 'rosewood'
      | 'limestone'
      | 'granite'
      | 'pine';

    type BuildingSignPalette = {
      material: BuildingMaterial;
      outline: string;
      postLight: string;
      postDark: string;
      postTop: string;
      boardFace: string;
      boardTop: string;
      boardBottom: string;
      etch: string;
      rivet: string;
      selectGlow: string;
      glintRgb: string;
    };

    const PALETTES: Record<string, BuildingSignPalette> = {
      // Royal Bank: fluted marble post, navy-slate board with gilded trim
      valenhold_bank: {
        material: 'marble',
        outline: '#161b29',
        postLight: '#efece3',
        postDark: '#b8b0a2',
        postTop: '#f5c542',
        boardFace: '#27385c',
        boardTop: '#e8c15a',
        boardBottom: '#18243d',
        etch: '#d4b464',
        rivet: '#fde047',
        selectGlow: '#f5c542',
        glintRgb: '254, 240, 138'
      },
      // Orin's Forge: dark forged iron post & soot-slate board with iron clamps and copper rivets
      valenhold_forge: {
        material: 'iron',
        outline: '#171414',
        postLight: '#737c8a',
        postDark: '#444b57',
        postTop: '#a4aebd',
        boardFace: '#4c515c',
        boardTop: '#828a99',
        boardBottom: '#2d3138',
        etch: '#202229',
        rivet: '#fb923c',
        selectGlow: '#fb923c',
        glintRgb: '254, 215, 170'
      },
      // Adventurers' Hall: warm guild oak post & plank with subtle crimson trim
      valenhold_hall: {
        material: 'guild_oak',
        outline: '#24140a',
        postLight: '#915c31',
        postDark: '#63391a',
        postTop: '#b87c4a',
        boardFace: '#c48f50',
        boardTop: '#e3b97f',
        boardBottom: '#8f5f2b',
        etch: '#4f2e15',
        rivet: '#dc2626',
        selectGlow: '#fde68a',
        glintRgb: '254, 243, 199'
      },
      // Sanctuary Apothecary: pale ashwood post & smooth ivory-parchment board with sage trim
      valenhold_sanctuary: {
        material: 'ash_sage',
        outline: '#1b2920',
        postLight: '#e3dfd3',
        postDark: '#b0a997',
        postTop: '#f7f5ee',
        boardFace: '#e4decb',
        boardTop: '#fbf8f0',
        boardBottom: '#b0a78e',
        etch: '#3b5743',
        rivet: '#4ade80',
        selectGlow: '#6ee787',
        glintRgb: '220, 252, 231'
      },
      // Archmage's Arcane Tower: moonstone-indigo column & starry indigo tablet with gold corners
      valenhold_wizard_tower: {
        material: 'moonstone',
        outline: '#141226',
        postLight: '#7a82b5',
        postDark: '#474d7a',
        postTop: '#b7c2f0',
        boardFace: '#2d3066',
        boardTop: '#5b61ad',
        boardBottom: '#1a1c40',
        etch: '#a5b4fc',
        rivet: '#7dd3fc',
        selectGlow: '#a78bfa',
        glintRgb: '224, 242, 254'
      },
      // Valenhold Pet Sanctuary: warm mossy cedar post & natural timber plank with green vine edge
      valenhold_pet_sanctuary: {
        material: 'mossy_cedar',
        outline: '#1e2416',
        postLight: '#8c6036',
        postDark: '#5d3d1f',
        postTop: '#ab7a4b',
        boardFace: '#bf9358',
        boardTop: '#deb981',
        boardBottom: '#856032',
        etch: '#453017',
        rivet: '#4ade80',
        selectGlow: '#86efac',
        glintRgb: '220, 252, 231'
      },
      // Barnaby's Boathouse: weathered lakeside driftwood post & sea-slate plaque with brass rivets
      mirrorlake_boathouse: {
        material: 'oak',
        outline: '#10222e',
        postLight: '#7b634b',
        postDark: '#4f3e2e',
        postTop: '#a3876a',
        boardFace: '#25536e',
        boardTop: '#4c88ab',
        boardBottom: '#163447',
        etch: '#bae6fd',
        rivet: '#fde047',
        selectGlow: '#7dd3fc',
        glintRgb: '224, 242, 254'
      },
      // Bram's Provisioner Store: classic warm rustic oak matching Valenhold's thatched cottages
      valenhold_shop: {
        material: 'oak',
        outline: '#24140a',
        postLight: '#8b572e',
        postDark: '#653a1b',
        postTop: '#a87042',
        boardFace: '#c89253',
        boardTop: '#e5bc82',
        boardBottom: '#976430',
        etch: '#513016',
        rivet: '#e5b94c',
        selectGlow: '#fbbf24',
        glintRgb: '255, 247, 214'
      },
      // Mira's Royal Boutique: lacquered plum-rosewood post & royal plum plaque with gilded trim
      valenhold_salon: {
        material: 'rosewood',
        outline: '#1f1029',
        postLight: '#8a4273',
        postDark: '#562447',
        postTop: '#b86ca0',
        boardFace: '#662885',
        boardTop: '#a453cc',
        boardBottom: '#3e1654',
        etch: '#e9c2f5',
        rivet: '#f5c542',
        selectGlow: '#f472b6',
        glintRgb: '252, 231, 243'
      },
      // Valenhold Grand Library: carved scholar limestone column & parchment stone tablet
      valenhold_library: {
        material: 'limestone',
        outline: '#182130',
        postLight: '#dedad0',
        postDark: '#a6a094',
        postTop: '#f5f2ea',
        boardFace: '#dcd5c0',
        boardTop: '#f5f0e1',
        boardBottom: '#a69d85',
        etch: '#2b3e5e',
        rivet: '#60a5fa',
        selectGlow: '#7dd3fc',
        glintRgb: '224, 242, 254'
      },
      // Hilda's Hearth & Bakery: warm honey-oak post & golden wheat plaque
      valenhold_bakery: {
        material: 'oak',
        outline: '#2b160a',
        postLight: '#9e6232',
        postDark: '#6e3f1c',
        postTop: '#c4834b',
        boardFace: '#d99a4a',
        boardTop: '#f5cb82',
        boardBottom: '#a36b28',
        etch: '#4f280e',
        rivet: '#fef08a',
        selectGlow: '#fbbf24',
        glintRgb: '254, 243, 199'
      },
      // The Old Millhouse: weathered barn-timber post & flour-dusted oak sign
      meadows_old_mill: {
        material: 'oak',
        outline: '#24180d',
        postLight: '#8a6239',
        postDark: '#5e4021',
        postTop: '#ad8253',
        boardFace: '#bd9664',
        boardTop: '#dec092',
        boardBottom: '#8c693e',
        etch: '#472d16',
        rivet: '#e5d4b3',
        selectGlow: '#fde68a',
        glintRgb: '254, 249, 195'
      },
      // Briarwood Ruined Chapel: mossy weathered stone post & violet-ward plaque
      briarwood_chapel: {
        material: 'granite',
        outline: '#191624',
        postLight: '#7b828a',
        postDark: '#4d535c',
        postTop: '#a4abb3',
        boardFace: '#5b5670',
        boardTop: '#877fa3',
        boardBottom: '#39354a',
        etch: '#e9d5ff',
        rivet: '#c084fc',
        selectGlow: '#c084fc',
        glintRgb: '233, 213, 255'
      },
      // Knight's Fortress: chiseled granite pillar & steel-banded dark stone signboard
      valenhold_knight_fortress: {
        material: 'granite',
        outline: '#191b22',
        postLight: '#949ca9',
        postDark: '#5b6372',
        postTop: '#c4cbd6',
        boardFace: '#858d9c',
        boardTop: '#c2c8d4',
        boardBottom: '#555d6b',
        etch: '#2a2f3a',
        rivet: '#ef4444',
        selectGlow: '#f87171',
        glintRgb: '254, 226, 226'
      },
      // Ranger's Archery Tower: dark pinewood post & hunter-green painted timber board
      valenhold_archery_tower: {
        material: 'pine',
        outline: '#152417',
        postLight: '#7c5934',
        postDark: '#52381e',
        postTop: '#9c7347',
        boardFace: '#3b6e44',
        boardTop: '#63a36d',
        boardBottom: '#23472a',
        etch: '#d8f0dc',
        rivet: '#eab308',
        selectGlow: '#4ade80',
        glintRgb: '220, 252, 231'
      }
    };

    const pal = PALETTES[portal.targetZoneId] ?? PALETTES.valenhold_shop;
    ctx.save();

    // 1. Ground contact shadow (matches roadside zone signposts)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(bx, by + r(0.7), Math.max(5, r(4.8)), Math.max(2.5, r(2.2)), 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft pulsing selection ring when player tapped this building signpost
    if (isSelected) {
      const pulse = 0.55 + 0.45 * Math.sin(now / 190);
      ctx.save();
      ctx.strokeStyle = pal.selectGlow;
      ctx.globalAlpha = 0.48 + pulse * 0.42;
      ctx.lineWidth = Math.max(1.5, u * 0.85);
      ctx.beginPath();
      ctx.ellipse(bx, by + r(0.5), r(6.8) + pulse * 1.4, r(3.4) + pulse * 0.7, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Material-matched base footing (matching drawPortalSignpost scale)
    if (pal.material === 'marble' || pal.material === 'limestone') {
      // Carved classical stone plinth
      ctx.fillStyle = pal.outline;
      ctx.fillRect(bx - r(2.7), by - r(1.4), r(5.4), r(1.8));
      ctx.fillStyle = pal.postLight;
      ctx.fillRect(bx - r(2.2), by - r(1.1), r(4.4), r(1.1));
    } else if (pal.material === 'iron' || pal.material === 'granite') {
      // Heavy iron / granite socket collar
      ctx.fillStyle = pal.outline;
      ctx.fillRect(bx - r(2.6), by - r(1.5), r(5.2), r(1.9));
      ctx.fillStyle = pal.postDark;
      ctx.fillRect(bx - r(2.1), by - r(1.2), r(4.2), r(1.2));
      ctx.fillStyle = pal.postLight;
      ctx.fillRect(bx - r(1.9), by - r(1.2), r(3.8), r(0.5));
    } else if (pal.material === 'moonstone') {
      // Moonstone arcane pedestal with thin gold trim
      ctx.fillStyle = '#251a40';
      ctx.fillRect(bx - r(2.7), by - r(1.3), r(5.4), r(1.7));
      ctx.fillStyle = '#6c72a3';
      ctx.fillRect(bx - r(2.2), by - r(1.1), r(4.4), r(1.1));
      ctx.fillStyle = '#e6c267';
      ctx.fillRect(bx - r(2.0), by - r(1.2), r(4.0), r(0.45));
    } else if (pal.material === 'mossy_cedar' || pal.material === 'pine' || pal.material === 'ash_sage') {
      // Small mossy grass & pebble footing
      ctx.fillStyle = '#1f4226';
      ctx.fillRect(bx - r(2.5), by - r(1.2), r(5.0), r(1.6));
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(bx - r(2.0), by - r(1.0), r(1.7), r(0.9));
      ctx.fillRect(bx + r(0.4), by - r(0.9), r(1.5), r(0.8));
    } else {
      // Classic cobblestone pebbles (same as wood zone signs)
      ctx.fillStyle = '#3b2b1d';
      ctx.fillRect(bx - r(2.2), by - r(1.1), r(4.4), r(1.5));
      ctx.fillStyle = '#73685c';
      ctx.fillRect(bx - r(1.8), by - r(0.9), r(1.4), r(0.9));
      ctx.fillRect(bx + r(0.7), by - r(0.8), r(1.1), r(0.8));
    }

    // 2. Vertical material-themed post shaft (exact same proportions as drawPortalSignpost)
    ctx.fillStyle = pal.outline;
    ctx.fillRect(bx - r(1.5), by - r(11.6), r(3.0), r(11.2));
    ctx.fillStyle = pal.postLight;
    ctx.fillRect(bx - r(0.9), by - r(11.0), r(1.0), r(10.1));
    ctx.fillStyle = pal.postDark;
    ctx.fillRect(bx + r(0.1), by - r(11.0), r(0.8), r(10.1));
    ctx.fillStyle = pal.postTop;
    ctx.fillRect(bx - r(0.9), by - r(11.0), r(1.8), r(0.8));

    // Subtle material shaft accent below the signboard
    if (pal.material === 'iron' || pal.material === 'granite') {
      ctx.fillStyle = '#2d3240';
      ctx.fillRect(bx - r(1.6), by - r(4.5), r(3.2), r(1.3));
      ctx.fillStyle = pal.rivet;
      ctx.fillRect(bx - r(0.4), by - r(4.1), r(0.8), r(0.6));
    } else if (pal.material === 'marble' || pal.material === 'rosewood') {
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(bx - r(1.2), by - r(4.4), r(2.4), r(0.9));
    } else if (pal.material === 'mossy_cedar') {
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(bx - r(1.1), by - r(4.6), r(1.4), r(0.9));
      ctx.fillRect(bx + r(0.1), by - r(3.5), r(1.0), r(0.8));
    }

    // 3. Compact beveled signboard (exact same 10.8 x 5.2 dimensions as N/S zone signposts — ZERO icons/images!)
    const boardTop = by - r(10.2);
    const boardH = r(5.2);
    const bw = r(10.8);
    const bl = bx - Math.round(bw / 2);

    if (isSelected) {
      const signGlow = this.getGlowSprite(`sign:${pal.selectGlow}`, [
        [0, `${pal.selectGlow}66`],
        [1, `${pal.selectGlow}00`]
      ]);
      ctx.drawImage(signGlow, bx - r(11), boardTop - r(5.5), r(22), boardH + r(11));
    }

    // Outline (glowing rim when selected)
    ctx.fillStyle = isSelected ? pal.selectGlow : pal.outline;
    ctx.fillRect(bl - r(0.7), boardTop - r(0.7), bw + r(1.4), boardH + r(1.4));

    // Board body + top sunlight bevel + lower shade
    ctx.fillStyle = pal.boardFace;
    ctx.fillRect(bl, boardTop, bw, boardH);
    ctx.fillStyle = pal.boardTop;
    ctx.fillRect(bl, boardTop, bw, r(1.0));
    ctx.fillStyle = pal.boardBottom;
    ctx.fillRect(bl, boardTop + boardH - r(1.0), bw, r(1.0));

    // Material-specific border trims (pure architectural craft, zero pictograms)
    if (pal.material === 'iron' || pal.material === 'granite') {
      // Forged iron / steel side clamps
      ctx.fillStyle = '#2c313d';
      ctx.fillRect(bl, boardTop, r(1.1), boardH);
      ctx.fillRect(bl + bw - r(1.1), boardTop, r(1.1), boardH);
    } else if (pal.material === 'marble' || pal.material === 'moonstone' || pal.material === 'rosewood') {
      // Gilded corner studs
      ctx.fillStyle = '#f4cb66';
      ctx.fillRect(bl, boardTop, r(1.0), r(1.0));
      ctx.fillRect(bl + bw - r(1.0), boardTop, r(1.0), r(1.0));
      ctx.fillRect(bl, boardTop + boardH - r(1.0), r(1.0), r(1.0));
      ctx.fillRect(bl + bw - r(1.0), boardTop + boardH - r(1.0), r(1.0), r(1.0));
    } else if (pal.material === 'limestone') {
      // Scholar sapphire vertical side borders
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(bl, boardTop + r(0.6), r(0.9), boardH - r(1.2));
      ctx.fillRect(bl + bw - r(0.9), boardTop + r(0.6), r(0.9), boardH - r(1.2));
    } else if (pal.material === 'guild_oak') {
      // Subtle crimson cloth trim line along bottom edge
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(bl + r(0.6), boardTop + boardH - r(1.0), bw - r(1.2), r(0.7));
    } else if (pal.material === 'ash_sage') {
      // Soft emerald-sage bottom trim
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(bl + r(0.6), boardTop + boardH - r(1.0), bw - r(1.2), r(0.65));
    } else if (pal.material === 'mossy_cedar') {
      // Tiny moss tuft clinging to top-right corner
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(bl + bw - r(2.6), boardTop - r(0.2), r(2.4), r(1.0));
      ctx.fillStyle = '#86efac';
      ctx.fillRect(bl + bw - r(2.2), boardTop - r(0.2), r(1.2), r(0.5));
    }

    // Etched lettering lines (matching roadside zone signs — clean stylized text grooves, no images!)
    ctx.fillStyle = pal.etch;
    ctx.fillRect(bl + r(2.0), boardTop + r(1.7), r(6.8), r(0.8));
    ctx.fillRect(bl + r(2.0), boardTop + r(3.0), r(4.8), r(0.8));

    // Tiny accent nail/pin on top-left corner (matching zone signposts' enamel dot)
    ctx.fillStyle = pal.rivet;
    ctx.fillRect(bl + r(0.7), boardTop + r(0.6), r(1.0), r(1.0));

    // 4. Subtle material cap above top of post (matching zone signposts' clean finials)
    if (pal.material === 'moonstone') {
      // Tiny astral star diamond cap
      ctx.fillStyle = pal.outline;
      ctx.fillRect(bx - r(1.4), boardTop - r(2.6), r(2.8), r(2.1));
      ctx.fillStyle = '#fde047';
      ctx.fillRect(bx - r(0.5), boardTop - r(2.4), r(1.0), r(1.8));
      ctx.fillRect(bx - r(1.0), boardTop - r(1.9), r(2.0), r(0.8));
    } else if (pal.material === 'granite') {
      // Chiseled mini stone battlement cap
      ctx.fillStyle = pal.outline;
      ctx.fillRect(bx - r(2.2), boardTop - r(2.0), r(4.4), r(1.4));
      ctx.fillStyle = '#c4cbd6';
      ctx.fillRect(bx - r(1.8), boardTop - r(1.7), r(1.0), r(0.9));
      ctx.fillRect(bx - r(0.4), boardTop - r(1.7), r(0.8), r(0.9));
      ctx.fillRect(bx + r(0.8), boardTop - r(1.7), r(1.0), r(0.9));
    } else if (pal.material === 'marble') {
      // Classical gold pediment cap
      ctx.fillStyle = pal.outline;
      ctx.fillRect(bx - r(2.0), boardTop - r(1.9), r(4.0), r(1.3));
      ctx.fillStyle = '#f5c542';
      ctx.fillRect(bx - r(1.5), boardTop - r(1.6), r(3.0), r(0.8));
    }

    // Subtle approach glint quietly inviting tapping
    if (distTiles <= 4.5 || isSelected) {
      const glint = 0.45 + 0.55 * Math.sin(now / 320 + portal.x * 1.7);
      ctx.fillStyle = `rgba(${pal.glintRgb}, ${(glint * 0.88).toFixed(3)})`;
      ctx.fillRect(bx - r(0.4), boardTop - r(0.3), r(1.0), r(1.0));
    }

    ctx.restore();
  }

  private drawDialogueSpeechBubble(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    isHero: boolean,
    now: number
  ): void {
    const bob = Math.sin(now / 260) * 2.5;
    const x = Math.round(cx);
    const y = Math.round(cy + bob);
    const w = 28;
    const h = 15;
    const left = Math.round(x - w / 2);
    const top = Math.round(y - h);
    const accent = isHero ? '#38bdf8' : '#facc15';
    const bg = isHero ? 'rgba(12, 32, 48, 0.94)' : 'rgba(26, 20, 12, 0.94)';

    ctx.save();
    // Crisp rounded pixel-art speech bubble
    ctx.fillStyle = bg;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(left, top, w, h, 5);
    ctx.fill();
    ctx.stroke();

    // Pointer tail
    ctx.beginPath();
    ctx.moveTo(x - 3, top + h);
    ctx.lineTo(x, top + h + 4);
    ctx.lineTo(x + 3, top + h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 3 gently animated speaking dots
    for (let i = 0; i < 3; i++) {
      const phase = (now / 240 - i * 0.7) % (Math.PI * 2);
      const dotLift = Math.max(0, Math.sin(phase)) * 2.2;
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(x - 6 + i * 6, top + h / 2 + 0.5 - dotLift, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private resolveNonOverlappingLabelY(
    x: number,
    y: number,
    width: number,
    height: number
  ): number {
    const padX = 5;
    const padY = 2;
    const halfW = width * 0.5 + padX;
    const step = height + 3;
    let curY = y;
    for (let attempt = 0; attempt < 4; attempt++) {
      const rx1 = x - halfW;
      const rx2 = x + halfW;
      const ry1 = curY - height - padY;
      const ry2 = curY + padY;
      let collided = false;
      for (let i = 0; i < this.frameLabelRects.length; i++) {
        const b = this.frameLabelRects[i];
        if (rx1 < b.x2 && rx2 > b.x1 && ry1 < b.y2 && ry2 > b.y1) {
          collided = true;
          break;
        }
      }
      if (!collided) break;
      curY -= step;
    }
    this.frameLabelRects.push({
      x1: x - halfW,
      y1: curY - height - padY,
      x2: x + halfW,
      y2: curY + padY
    });
    return curY;
  }

  private drawWorldLabel(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    color: string,
    icon?: HTMLCanvasElement | HTMLCanvasElement[] | null
  ): number {
    const size = this.tileSize >= 54 ? 12 : 11;
    ctx.font = `700 ${size}px Inter, -apple-system, sans-serif`;
    ctx.textBaseline = 'bottom';
    const iconList = Array.isArray(icon) ? icon : icon ? [icon] : [];
    const iconSize = this.tileSize >= 54 ? 14 : 13;
    const gap = 3;
    const iconsTotalW = iconList.length * (iconSize + gap);
    const cacheKey = `${size}:${text}`;
    let textW = this.labelWidthCache.get(cacheKey);
    if (textW === undefined) {
      textW = ctx.measureText(text).width;
      if (this.labelWidthCache.size > 512) this.labelWidthCache.clear();
      this.labelWidthCache.set(cacheKey, textW);
    }
    const totalW = iconsTotalW + textW;
    const resolvedY = this.resolveNonOverlappingLabelY(x, y, totalW, size + 2);

    if (iconList.length === 0) {
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.82)';
      ctx.fillText(text, x + 1, resolvedY + 1);
      ctx.fillStyle = color;
      ctx.fillText(text, x, resolvedY);
      return resolvedY;
    }
    const startX = Math.round(x - totalW / 2);
    const iconY = Math.round(resolvedY - iconSize + 1);
    const prevSmooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    for (let i = 0; i < iconList.length; i++) {
      ctx.drawImage(iconList[i], startX + i * (iconSize + gap), iconY, iconSize, iconSize);
    }
    ctx.imageSmoothingEnabled = prevSmooth;
    ctx.textAlign = 'left';
    const textX = startX + iconsTotalW;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.82)';
    ctx.fillText(text, textX + 1, resolvedY + 1);
    ctx.fillStyle = color;
    ctx.fillText(text, textX, resolvedY);
    return resolvedY;
  }

  /** Renders a sleek, concise, semi-transparent glass tooltip when approaching any building or roadside sign. */
  private drawProximitySignTooltip(
    ctx: CanvasRenderingContext2D,
    anchorX: number,
    anchorY: number,
    portal: PortalState,
    proximityAlpha: number,
    isBuilding: boolean,
    isLocked = false
  ): void {
    if (proximityAlpha <= 0.04) return;
    const rawLabel = portal.label.replace(/\s*\(Town\)\s*/i, '').trim();
    const meta = ZONE_METADATA[portal.targetZoneId];
    const BUILDING_HINTS: Record<string, string> = {
      valenhold_bank: 'Vault & Item Storage',
      valenhold_forge: 'Smelt, Forge & Enhance',
      valenhold_shop: 'Potions, Tools & Gear',
      valenhold_hall: 'Quests, PQs & Tavern',
      valenhold_sanctuary: 'Healing & Herblore',
      valenhold_salon: 'Hair, Outfit & Style',
      valenhold_bakery: 'Bakery & Hearth Ovens',
      valenhold_pet_sanctuary: 'Pets & Mounts',
      valenhold_library: 'Bestiary & Drop Rates',
      valenhold_wizard_tower: 'Arcane Trials & Magic',
      valenhold_knight_fortress: 'Vanguard Trials & Plate',
      valenhold_archery_tower: 'Ranger Trials & Bows',
      mirrorlake_boathouse: 'Nets, Rods & Tackle',
      meadows_old_mill: 'Grain Mill & Flour Sacks',
      briarwood_chapel: 'Haunted Chapel (Lv.5+)'
    };
    // Parse compact title + short 2–4 word subtitle so signs stay concise and never block player sightlines
    const parenMatch = rawLabel.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
    const title = (parenMatch ? parenMatch[1] : rawLabel).trim();
    const subtitle = isLocked
      ? 'Quest Locked'
      : isBuilding
        ? (BUILDING_HINTS[portal.targetZoneId] ?? 'Step Inside')
        : parenMatch
          ? parenMatch[2].trim()
          : meta?.isSafeZone
            ? 'Safe Zone'
            : (meta?.subtitle?.split('•')[0]?.trim() || 'Wilderness');

    ctx.save();
    ctx.font = '700 10.5px Inter, -apple-system, sans-serif';
    const titleW = ctx.measureText(title).width;
    ctx.font = '600 9px Inter, -apple-system, sans-serif';
    const subW = subtitle ? ctx.measureText(subtitle).width : 0;
    const pillW = Math.ceil(Math.max(titleW, subW) + 16);
    const pillH = subtitle ? 28 : 18;
    const resolvedBottomY = this.resolveNonOverlappingLabelY(anchorX, anchorY, pillW, pillH);
    const pillX = Math.round(anchorX - pillW * 0.5);
    const pillY = Math.round(resolvedBottomY - pillH);

    // Semi-transparent glass panel (max 0.78 alpha) so player & surroundings remain clearly visible underneath!
    ctx.globalAlpha = proximityAlpha * 0.78;
    ctx.fillStyle = isLocked ? 'rgba(34, 15, 19, 0.84)' : 'rgba(13, 19, 30, 0.80)';
    ctx.strokeStyle = isLocked
      ? 'rgba(248, 113, 113, 0.65)'
      : isBuilding
        ? 'rgba(250, 204, 21, 0.58)'
        : 'rgba(148, 163, 184, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 6);
    ctx.fill();
    ctx.stroke();

    // Subtle pointer caret aimed at the wooden signpost
    ctx.fillStyle = isLocked ? 'rgba(34, 15, 19, 0.84)' : 'rgba(13, 19, 30, 0.80)';
    ctx.beginPath();
    ctx.moveTo(anchorX - 4, pillY + pillH);
    ctx.lineTo(anchorX + 4, pillY + pillH);
    ctx.lineTo(anchorX, pillY + pillH + 4);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = proximityAlpha * 0.92;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = '700 10.5px Inter, -apple-system, sans-serif';
    ctx.fillStyle = isLocked ? '#fca5a5' : isBuilding ? '#fef08a' : '#f1f5f9';
    ctx.fillText(title, anchorX, pillY + 4);
    if (subtitle) {
      ctx.font = '600 9px Inter, -apple-system, sans-serif';
      ctx.fillStyle = isLocked ? '#fda4af' : '#cbd5e1';
      ctx.fillText(subtitle, anchorX, pillY + 16);
    }
    ctx.restore();
  }

  private wrapChatText(
    ctx: CanvasRenderingContext2D,
    text: string,
    maxWidth: number,
    maxLines = 3
  ): string[] {
    const words = text.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let current = '';

    const pushLine = (line: string) => {
      if (line) lines.push(line);
    };

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
        continue;
      }
      if (current) {
        pushLine(current);
        current = '';
      }
      if (ctx.measureText(word).width <= maxWidth) {
        current = word;
      } else {
        // Hard-break ultra-long unspaced tokens so they never overflow the bubble
        let chunk = '';
        for (const ch of word) {
          if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
            pushLine(chunk);
            chunk = ch;
          } else {
            chunk += ch;
          }
        }
        current = chunk;
      }
    }
    pushLine(current);

    if (lines.length <= maxLines) return lines;
    const clipped = lines.slice(0, maxLines);
    let last = clipped[maxLines - 1];
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
      last = last.slice(0, -1).trimEnd();
    }
    clipped[maxLines - 1] = `${last}…`;
    return clipped;
  }

  private drawChatBubble(
    ctx: CanvasRenderingContext2D,
    bubble: ActiveChatBubble,
    x: number,
    y: number,
    now: number
  ): void {
    const elapsed = Math.max(0, now - bubble.createdAt);
    const remaining = Math.max(0, bubble.durationMs - elapsed);
    if (remaining <= 0) return;

    const popT = Math.min(1, elapsed / 140);
    const popEase = 1 - Math.pow(1 - popT, 3);
    const fadeT = Math.min(1, remaining / 700);
    const alpha = Math.min(popEase, fadeT);
    const yOffset = Math.round((1 - popEase) * 5 - (1 - fadeT) * 6);

    const fontSize = this.tileSize >= 54 ? 11 : 10;
    const lineH = fontSize + 4;
    const maxTextW = 162;
    const padX = 8;
    const padY = 5;
    const tailH = 6;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.font = `700 ${fontSize}px "JetBrains Mono", monospace`;
    let lines = bubble.wrappedLines;
    let textW = bubble.wrappedTextW ?? 0;
    if (!lines || bubble.wrappedFontSize !== fontSize) {
      lines = this.wrapChatText(ctx, bubble.text, maxTextW, 3);
      textW = 0;
      for (const line of lines) {
        textW = Math.max(textW, ctx.measureText(line).width);
      }
      bubble.wrappedLines = lines;
      bubble.wrappedFontSize = fontSize;
      bubble.wrappedTextW = textW;
    }
    if (lines.length === 0) {
      ctx.restore();
      return;
    }
    const boxW = Math.max(40, Math.ceil(textW) + padX * 2);
    const boxH = lines.length * lineH + padY * 2 - 2;
    const left = Math.round(-boxW / 2);
    const top = Math.round(-tailH - boxH);

    const isParty = bubble.channel === 'party';
    const isGuild = bubble.channel === 'guild';
    const bgColor = isParty ? '#16314a' : isGuild ? '#163626' : '#f8f0dc';
    const innerBevel = isParty ? '#29577d' : isGuild ? '#266346' : '#ffffff';
    const borderColor = isParty ? '#67c7ff' : isGuild ? '#6ee7b7' : '#3a2c1c';
    const textColor = isParty ? '#e6f6ff' : isGuild ? '#dcfce7' : '#1b140d';

    ctx.globalAlpha = alpha;
    ctx.translate(Math.round(x), Math.round(y + yOffset));

    // Pixel drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.fillRect(left + 2, top + 2, boxW, boxH);

    // Outer 2px stepped-corner pixel border (classic OSRS / MapleStory speech bubble)
    ctx.fillStyle = '#120d09';
    ctx.fillRect(left + 2, top - 2, boxW - 4, boxH + 4);
    ctx.fillRect(left - 2, top + 2, boxW + 4, boxH - 4);
    ctx.fillRect(left, top, boxW, boxH);

    // Accent pixel frame + main fill
    ctx.fillStyle = borderColor;
    ctx.fillRect(left + 1, top - 1, boxW - 2, boxH + 2);
    ctx.fillRect(left - 1, top + 1, boxW + 2, boxH - 2);

    ctx.fillStyle = bgColor;
    ctx.fillRect(left + 1, top + 1, boxW - 2, boxH - 2);

    // Top inner pixel highlight
    ctx.fillStyle = innerBevel;
    ctx.fillRect(left + 2, top + 1, boxW - 4, 1);

    // Stepped pixel pointer tail pointing cleanly down at speaker
    const bottomY = top + boxH;
    ctx.fillStyle = '#120d09';
    ctx.fillRect(-5, bottomY, 10, 2);
    ctx.fillRect(-3, bottomY + 2, 6, 2);
    ctx.fillRect(-1, bottomY + 4, 2, 2);
    ctx.fillStyle = borderColor;
    ctx.fillRect(-4, bottomY, 8, 1);
    ctx.fillRect(-2, bottomY + 1, 4, 2);
    ctx.fillStyle = bgColor;
    ctx.fillRect(-3, bottomY - 1, 6, 2);
    ctx.fillRect(-1, bottomY + 1, 2, 2);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = textColor;
    for (let i = 0; i < lines.length; i++) {
      const lineY = top + padY + lineH * (i + 0.5) - 1;
      ctx.fillText(lines[i], 0, lineY);
    }

    ctx.restore();
  }

  private drawEmoteBubble(
    ctx: CanvasRenderingContext2D,
    emote: ActiveEmoteBubble,
    x: number,
    y: number,
    now: number
  ): void {
    const elapsed = Math.max(0, now - emote.createdAt);
    const remaining = Math.max(0, emote.durationMs - elapsed);
    if (remaining <= 0) return;

    const popT = Math.min(1, elapsed / 200);
    // Crisp spring pop-in with gentle settle
    const spring = popT < 1 ? 0.68 + 0.32 * popT + Math.sin(popT * Math.PI) * 0.26 : 1;
    const fadeT = Math.min(1, remaining / 550);
    const alpha = Math.min(1, popT * 2.8, fadeT);
    const bob = Math.sin(elapsed / 180) * 2.4;
    const size = 36;
    const half = size / 2;
    const tailH = 6;
    const def = EMOTE_DEFS[emote.emoteId];
    const accent = def?.accentColor ?? '#f5c64f';
    const frame = Math.floor(elapsed / 260) % 2;
    const iconCanvas = getEmoteSpriteCanvas(emote.emoteId, frame);

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = alpha;
    ctx.translate(Math.round(x), Math.round(y - tailH + bob));
    ctx.scale(spring, spring);

    // Subtle soft ground-style drop shadow behind pixel bubble
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.fillRect(-half + 2, -size + 2, size, size);

    // Crisp outer stepped-corner ink outline
    ctx.fillStyle = '#140e0a';
    ctx.fillRect(-half + 3, -size - 2, size - 6, size + 4);
    ctx.fillRect(-half + 1, -size - 1, size - 2, size + 2);
    ctx.fillRect(-half - 2, -size + 3, size + 4, size - 6);
    ctx.fillRect(-half - 1, -size + 1, size + 2, size - 2);

    // Per-emote vibrant accent bevel frame
    ctx.fillStyle = accent;
    ctx.fillRect(-half + 2, -size - 1, size - 4, size + 2);
    ctx.fillRect(-half - 1, -size + 2, size + 2, size - 4);
    ctx.fillRect(-half, -size, size, size);

    // Warm ivory parchment body + top specular highlight & bottom warm bevel
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(-half + 1, -size + 1, size - 2, size - 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-half + 2, -size + 1, size - 4, 2);
    ctx.fillStyle = '#efe0c2';
    ctx.fillRect(-half + 2, -3, size - 4, 2);

    // Stepped pixel pointer tail
    ctx.fillStyle = '#140e0a';
    ctx.fillRect(-5, 0, 10, 2);
    ctx.fillRect(-3, 2, 6, 2);
    ctx.fillRect(-1, 4, 2, 2);
    ctx.fillStyle = accent;
    ctx.fillRect(-4, 0, 8, 1);
    ctx.fillRect(-2, 1, 4, 2);
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(-3, -1, 6, 2);
    ctx.fillRect(-1, 1, 2, 2);

    // Per-emote bespoke inner icon micro-animation
    ctx.save();
    ctx.translate(0, -half);
    if (emote.emoteId === 'wave') {
      ctx.rotate(Math.sin(elapsed / 95) * 0.17);
    } else if (emote.emoteId === 'heart') {
      const pulse = 1 + Math.max(0, Math.sin(elapsed / 120)) * 0.12;
      ctx.scale(pulse, pulse);
    } else if (emote.emoteId === 'laugh' || emote.emoteId === 'cheer') {
      ctx.translate(0, Math.round(Math.sin(elapsed / 85) * 1.4));
    } else if (emote.emoteId === 'skull') {
      ctx.translate(Math.round(Math.sin(elapsed / 70) * 1.1), 0);
    } else if (emote.emoteId === 'sweat') {
      ctx.translate(0, Math.round(Math.sin(elapsed / 220) * 1.2));
    }
    ctx.drawImage(iconCanvas, -14, -14, 28, 28);
    ctx.restore();

    // Drifting ambient pixel sparkles around the emote badge
    const sparkPhase = (elapsed % 900) / 900;
    const sparkAlpha = Math.sin(sparkPhase * Math.PI) * alpha;
    if (sparkAlpha > 0.08) {
      ctx.globalAlpha = sparkAlpha;
      const rise = Math.round(sparkPhase * 9);
      ctx.fillStyle = accent;
      ctx.fillRect(-half - 5, -size + 6 - rise, 2, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(half + 3, -size + 12 - Math.round(((elapsed + 450) % 900) / 900 * 9), 2, 2);
    }

    ctx.restore();
  }

  private drawAmbientBiomeParticles(
    ctx: CanvasRenderingContext2D,
    viewW: number,
    viewH: number,
    now: number,
    dtSec: number
  ): void {
    if (!this.showWeather) return;
    const zoneId = this.map?.id ?? '';
    if (!zoneId) return;

    type WeatherShape = 'flake' | 'wisp' | 'ember' | 'sparkle' | 'petal' | 'mote' | 'pollen';
    const isInterior = Boolean(this.map?.isInterior);
    const getPaletteForZone = (
      id: string
    ): { colors: string[]; vx: number; vy: number; count: number; glow: boolean; shape: WeatherShape } => {
      if (id === 'valenhold_forge' || id === 'ironpeak' || id === 'ironpeak_depths') {
        return { colors: ['#fb923c', '#fde047', '#f87171'], vx: 12, vy: -24, count: 24, glow: true, shape: 'ember' };
      }
      if (isInterior) {
        return { colors: ['#fef3c7', '#fde68a', '#fffbeb'], vx: 4, vy: -3, count: 14, glow: true, shape: 'mote' };
      }
      if (id === 'valenhold') {
        return { colors: ['#fbcfe8', '#fef08a', '#f9a8d4', '#fffbeb'], vx: 13, vy: 14, count: 22, glow: true, shape: 'petal' };
      }
      if (isTutorialZoneId(id)) {
        return { colors: ['#fef08a', '#e0f2fe', '#fbcfe8'], vx: 15, vy: 10, count: 22, glow: true, shape: 'petal' };
      }
      if (id === 'meadows' || id === 'meadows_quarry' || id === 'sunbrook_crossing' || id === 'goblin_outpost' || id === 'frontier_outpost') {
        return { colors: ['#fef08a', '#fffbeb', '#bbf7d0'], vx: 16, vy: 8, count: 24, glow: true, shape: 'pollen' };
      }
      if (id === 'mirrorlake' || id === 'starlight_cove' || id === 'starlight_shoals') {
        return { colors: ['#bae6fd', '#7dd3fc', '#fef08a'], vx: 7, vy: -9, count: 24, glow: true, shape: 'sparkle' };
      }
      if (
        id === 'whisperwood' ||
        id === 'highland_watch' ||
        id === 'briarwood_thicket' ||
        id === 'briarwood_chapel_grounds' ||
        id === 'blightwood_outskirts' ||
        id === 'blightwood_glade' ||
        id === 'ironfang_timberlands'
      ) {
        return { colors: ['#bef264', '#fde047', '#86efac'], vx: 6, vy: -8, count: 26, glow: true, shape: 'mote' };
      }
      if (
        id === 'obsidian_caldera' ||
        id === 'caldera_core' ||
        id === 'foundry_approach' ||
        id === 'slag_trenches' ||
        id === 'ashen_citadel' ||
        id.startsWith('pq_ashen_citadel_raid')
      ) {
        return { colors: ['#ef4444', '#f97316', '#fde047'], vx: 14, vy: -36, count: 38, glow: true, shape: 'ember' };
      }
      if (id === 'vanguard_camp' || id === 'cinder_flats' || id === 'lair_cinder_vault' || id === 'lair_slag_kiln' || id === 'lair_ash_reliquary') {
        return { colors: ['#fb923c', '#fde047', '#cbd5e1'], vx: 9, vy: -18, count: 24, glow: true, shape: 'ember' };
      }
      if (id === 'sunscorched_dunes' || id === 'mirage_canyon') {
        return { colors: ['#fde68a', '#fbbf24', '#fed7aa'], vx: 52, vy: 11, count: 28, glow: false, shape: 'wisp' };
      }
      if (id === 'frostpeak_summit' || id === 'glacier_ridge') {
        return { colors: ['#ffffff', '#e0f2fe', '#bae6fd'], vx: -18, vy: 36, count: 38, glow: false, shape: 'flake' };
      }
      return { colors: ['#c084fc', '#fb923c', '#94a3b8'], vx: 5, vy: -14, count: 22, glow: true, shape: 'ember' };
    };

    const cfg = getPaletteForZone(zoneId);
    if (this.ambientZoneId !== zoneId || this.ambientParticles.length !== cfg.count) {
      this.ambientZoneId = zoneId;
      this.ambientParticles = Array.from({ length: cfg.count }, (_, idx) => ({
        x: ((idx * 137.5) % Math.max(1, viewW)),
        y: ((idx * 91.3) % Math.max(1, viewH)),
        vx: cfg.vx * (0.65 + (idx % 5) * 0.16),
        vy: cfg.vy * (0.65 + (idx % 4) * 0.18),
        size: 2 + (idx % 3 === 0 ? 1.5 : 0),
        phase: idx * 1.17,
        color: cfg.colors[idx % cfg.colors.length]
      }));
    }

    ctx.save();
    for (let idx = 0; idx < this.ambientParticles.length; idx++) {
      const pt = this.ambientParticles[idx];
      pt.x += (pt.vx + Math.sin(now / 900 + pt.phase) * 9) * dtSec;
      pt.y += (pt.vy + Math.cos(now / 1100 + pt.phase) * 5) * dtSec;
      if (pt.x > viewW + 14) pt.x = -10;
      if (pt.x < -14) pt.x = viewW + 10;
      if (pt.y > viewH + 14) pt.y = -10;
      if (pt.y < -14) pt.y = viewH + 10;

      const twinkle = cfg.glow
        ? 0.30 + 0.44 * (0.5 + 0.5 * Math.sin(now / 420 + pt.phase * 2.1))
        : 0.40 + 0.28 * (0.5 + 0.5 * Math.sin(now / 620 + pt.phase));
      const rx = Math.round(pt.x);
      const ry = Math.round(pt.y);
      const sz = Math.round(pt.size);
      ctx.globalAlpha = twinkle;
      ctx.fillStyle = pt.color;

      if (cfg.shape === 'flake') {
        ctx.fillRect(rx, ry, sz, sz);
        if (sz >= 3) {
          ctx.globalAlpha = twinkle * 0.65;
          ctx.fillRect(rx - 1, ry + 1, sz + 2, 1);
          ctx.fillRect(rx + 1, ry - 1, 1, sz + 2);
        }
      } else if (cfg.shape === 'wisp') {
        ctx.globalAlpha = twinkle * 0.55;
        ctx.fillRect(rx, ry, sz * 4, Math.max(1, sz - 1));
      } else if (cfg.shape === 'ember') {
        ctx.globalAlpha = twinkle * 0.35;
        ctx.fillRect(rx - 1, ry - 1, sz + 2, sz + 2);
        ctx.globalAlpha = twinkle;
        ctx.fillRect(rx, ry, sz, sz);
      } else if (cfg.shape === 'sparkle') {
        ctx.fillRect(rx, ry, sz, sz);
        ctx.globalAlpha = twinkle * 0.55;
        ctx.fillRect(rx - 2, ry + Math.floor(sz / 2), sz + 4, 1);
        ctx.fillRect(rx + Math.floor(sz / 2), ry - 2, 1, sz + 4);
      } else if (cfg.shape === 'mote') {
        // Soft sunlit dust mote / forest spore with delicate glowing halo
        ctx.globalAlpha = twinkle * 0.28;
        ctx.fillRect(rx - 1, ry - 1, sz + 2, sz + 2);
        ctx.globalAlpha = twinkle * 0.92;
        ctx.fillRect(rx, ry, Math.max(1, sz - 1), Math.max(1, sz - 1));
      } else if (cfg.shape === 'pollen') {
        if (idx < 3) {
          // Tiny storybook pixel meadow butterfly gently fluttering over wildflowers!
          const wingOpen = Math.sin(now / 110 + pt.phase * 3) > 0;
          ctx.globalAlpha = 0.86;
          ctx.fillStyle = idx === 0 ? '#fde047' : idx === 1 ? '#fffbeb' : '#fed7aa';
          if (wingOpen) {
            ctx.fillRect(rx - 2, ry - 1, 2, 2);
            ctx.fillRect(rx + 1, ry - 1, 2, 2);
          } else {
            ctx.fillRect(rx - 1, ry - 2, 1, 2);
            ctx.fillRect(rx + 1, ry - 2, 1, 2);
          }
          ctx.fillStyle = '#5c4028';
          ctx.fillRect(rx, ry - 1, 1, 2);
        } else {
          // Drifting sunlit dandelion fluff / golden meadow pollen mote
          ctx.globalAlpha = twinkle * 0.3;
          ctx.fillRect(rx - 1, ry, sz + 1, 1);
          ctx.fillRect(rx, ry - 1, 1, sz + 1);
          ctx.globalAlpha = twinkle * 0.88;
          ctx.fillRect(rx, ry, 2, 2);
        }
      } else {
        // Gentle fluttering 2-frame tumbling blossom petal with sunlit tip
        const flip = Math.sin(now / 260 + pt.phase * 2) > 0;
        ctx.fillRect(rx, ry, flip ? sz + 1 : sz, flip ? 2 : sz);
        ctx.globalAlpha = twinkle * 0.85;
        ctx.fillStyle = '#fffef5';
        ctx.fillRect(rx, ry, 1, 1);
      }
    }
    ctx.restore();
  }

  private drawFloatingText(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    color: string,
    alpha: number,
    fontSize: number,
    strokeColor = 'rgba(0, 0, 0, 0.9)',
    fontFamily = '"JetBrains Mono", monospace'
  ): void {
    if (!text) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.font = `800 ${fontSize}px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = strokeColor;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  private getEffectiveNpcMarker(npc: NpcState): NpcQuestMarkerDetail | null {
    if (!this.self) return null;
    const questDetail = getNpcQuestMarkerDetail(this.self, npc.id);
    if (npc.role !== 'quest_board') return questDetail;
    const ready = getTownBoardReadyCount(this.self, npc.id, this.snapshot?.serverTime ?? Date.now());
    if (ready.turninReady > 0 || ready.chestReady) {
      return { kind: 'turnin', storyLine: 'hunt', questId: npc.id };
    }
    if (questDetail?.kind === 'turnin') return questDetail;
    if (questDetail?.kind === 'available') return questDetail;
    if (ready.availableDaily > 0) {
      return { kind: 'available', storyLine: 'hunt', questId: npc.id };
    }
    return questDetail;
  }

  private drawTownQuestBoard(
    ctx: CanvasRenderingContext2D,
    npc: NpcState,
    ts: number,
    now: number
  ): void {
    const x = npc.x * ts;
    const y = npc.y * ts;
    const theme = TOWN_QUEST_BOARDS[npc.id]?.theme ?? 'oak_gold';

    // Biome-tailored timber, roof, backing, and lantern palettes so every town board belongs to its region!
    const palettes: Record<
      string,
      {
        post: string;
        postHi: string;
        frame: string;
        frameDark: string;
        roof: string;
        roofHi: string;
        backing: string;
        trim: string;
        glow: string;
        capSnow?: boolean;
        capMoss?: boolean;
        emberRune?: boolean;
      }
    > = {
      oak_gold: {
        post: '#5c381c',
        postHi: '#8a582e',
        frame: '#6e4220',
        frameDark: '#361f0d',
        roof: '#7c2d12',
        roofHi: '#b45309',
        backing: '#9a683a',
        trim: '#facc15',
        glow: 'rgba(253, 210, 96, 0.28)'
      },
      driftwood: {
        post: '#5b5349',
        postHi: '#857b6e',
        frame: '#6b6052',
        frameDark: '#322d26',
        roof: '#275a78',
        roofHi: '#3b82a6',
        backing: '#8f7556',
        trim: '#7dd3fc',
        glow: 'rgba(254, 215, 118, 0.25)'
      },
      mossy_cedar: {
        post: '#4d321c',
        postHi: '#744b2b',
        frame: '#5a3a21',
        frameDark: '#2a1a0e',
        roof: '#2d5a2e',
        roofHi: '#4f8a48',
        backing: '#875c36',
        trim: '#86efac',
        glow: 'rgba(253, 224, 128, 0.24)',
        capMoss: true
      },
      iron_slate: {
        post: '#3d4552',
        postHi: '#64748b',
        frame: '#475569',
        frameDark: '#1e293b',
        roof: '#334155',
        roofHi: '#64748b',
        backing: '#6d5542',
        trim: '#fb923c',
        glow: 'rgba(251, 146, 60, 0.30)'
      },
      sandstone: {
        post: '#9c7848',
        postHi: '#caa66e',
        frame: '#b0864f',
        frameDark: '#5b4120',
        roof: '#9a3412',
        roofHi: '#dc6838',
        backing: '#8f6236',
        trim: '#fde047',
        glow: 'rgba(251, 191, 36, 0.28)'
      },
      frost_pine: {
        post: '#475569',
        postHi: '#7689a3',
        frame: '#526074',
        frameDark: '#1f2937',
        roof: '#3b5b7a',
        roofHi: '#6791b8',
        backing: '#7c6248',
        trim: '#bae6fd',
        glow: 'rgba(254, 215, 118, 0.28)',
        capSnow: true
      },
      obsidian: {
        post: '#26212c',
        postHi: '#4a4054',
        frame: '#312a38',
        frameDark: '#141019',
        roof: '#3b1d22',
        roofHi: '#7f1d1d',
        backing: '#4a3533',
        trim: '#fb923c',
        glow: 'rgba(249, 115, 22, 0.36)',
        emberRune: true
      }
    };
    const pal = palettes[theme] ?? palettes.oak_gold;

    const u = Math.max(1, ts / 24);
    const cx = Math.round(x + ts * 0.5);
    const footY = Math.round(y + ts * 0.96);

    ctx.save();
    // Grounded contact shadow beneath both sturdy timber posts
    this.drawGroundedContactShadow(ctx, cx, footY, ts * 0.56);

    const postW = Math.round(4 * u);
    const postH = Math.round(23 * u);
    const leftPostX = Math.round(cx - 12 * u);
    const rightPostX = Math.round(cx + 8 * u);
    const postTopY = footY - postH;

    // Grounded stone plinth bases anchoring posts solidly into the terrain
    ctx.fillStyle = '#3f3f46';
    ctx.fillRect(leftPostX - Math.round(1.5 * u), footY - Math.round(3 * u), postW + Math.round(3 * u), Math.round(3.5 * u));
    ctx.fillRect(rightPostX - Math.round(1.5 * u), footY - Math.round(3 * u), postW + Math.round(3 * u), Math.round(3.5 * u));
    ctx.fillStyle = '#71717a';
    ctx.fillRect(leftPostX - Math.round(1 * u), footY - Math.round(3 * u), postW + Math.round(2 * u), Math.round(1.2 * u));
    ctx.fillRect(rightPostX - Math.round(1 * u), footY - Math.round(3 * u), postW + Math.round(2 * u), Math.round(1.2 * u));

    // Twin vertical support posts with 16-bit highlight edge
    for (const pxPos of [leftPostX, rightPostX]) {
      ctx.fillStyle = pal.frameDark;
      ctx.fillRect(pxPos - 1, postTopY, postW + 2, postH - Math.round(2 * u));
      ctx.fillStyle = pal.post;
      ctx.fillRect(pxPos, postTopY, postW, postH - Math.round(2.5 * u));
      ctx.fillStyle = pal.postHi;
      ctx.fillRect(pxPos, postTopY, Math.max(1, Math.round(1.2 * u)), postH - Math.round(3 * u));
    }

    // Noticeboard frame & cork backing panel
    const boardW = Math.round(30 * u);
    const boardH = Math.round(18 * u);
    const boardX = Math.round(cx - boardW / 2);
    const boardY = Math.round(footY - 26 * u);

    ctx.fillStyle = pal.frameDark;
    ctx.fillRect(boardX - Math.round(1.5 * u), boardY - Math.round(1.2 * u), boardW + Math.round(3 * u), boardH + Math.round(2.6 * u));
    ctx.fillStyle = pal.frame;
    ctx.fillRect(boardX, boardY, boardW, boardH);
    ctx.fillStyle = pal.postHi;
    ctx.fillRect(boardX + Math.round(1 * u), boardY + Math.round(1 * u), boardW - Math.round(2 * u), Math.round(1.2 * u));

    // Inner recessed wood/cork backing
    const innerX = boardX + Math.round(2.4 * u);
    const innerY = boardY + Math.round(2.4 * u);
    const innerW = boardW - Math.round(4.8 * u);
    const innerH = boardH - Math.round(4.8 * u);
    ctx.fillStyle = pal.frameDark;
    ctx.fillRect(innerX - 1, innerY - 1, innerW + 2, innerH + 2);
    ctx.fillStyle = pal.backing;
    ctx.fillRect(innerX, innerY, innerW, innerH);
    // Horizontal plank grain lines
    ctx.fillStyle = 'rgba(24, 14, 6, 0.22)';
    ctx.fillRect(innerX, innerY + Math.round(innerH * 0.34), innerW, Math.max(1, Math.round(0.8 * u)));
    ctx.fillRect(innerX, innerY + Math.round(innerH * 0.68), innerW, Math.max(1, Math.round(0.8 * u)));

    // Pinned parchment contracts with ink lines, wax seals & subtle corner flutter!
    const flutter = Math.sin(now / 620 + npc.x * 0.7) * 0.7 * u;
    const notes = [
      { ox: 1.4, oy: 1.2, w: 6.4, h: 7.4, bg: '#fef3c7', seal: '#dc2626', fl: 0 },
      { ox: 9.2, oy: 0.9, w: 6.8, h: 6.4, bg: '#fde68a', seal: '#d97706', fl: 0 },
      { ox: 17.4, oy: 1.5, w: 6.2, h: 7.6, bg: '#fffbeb', seal: '#16a34a', fl: flutter },
      { ox: 4.8, oy: 6.8, w: 6.6, h: 5.8, bg: '#fef9c3', seal: '#b91c1c', fl: -flutter * 0.7 },
      { ox: 13.0, oy: 6.6, w: 5.8, h: 5.6, bg: '#fde68a', seal: '#2563eb', fl: 0 }
    ];
    for (const n of notes) {
      const nx = Math.round(innerX + n.ox * u);
      const ny = Math.round(innerY + n.oy * u);
      const nw = Math.round(n.w * u);
      const nh = Math.round(n.h * u);
      // Drop shadow under parchment
      ctx.fillStyle = 'rgba(20, 12, 6, 0.35)';
      ctx.fillRect(nx + Math.round(0.8 * u), ny + Math.round(0.9 * u), nw, nh);
      // Parchment sheet (slight breeze sway on lower edge)
      ctx.fillStyle = n.bg;
      ctx.fillRect(nx, ny, nw, Math.max(2, nh - Math.round(1.2 * u)));
      ctx.fillRect(nx + Math.round(n.fl), ny + Math.max(1, nh - Math.round(1.6 * u)), nw, Math.round(1.6 * u));
      // Inked script lines
      ctx.fillStyle = '#78350f';
      ctx.fillRect(nx + Math.round(1.1 * u), ny + Math.round(2.1 * u), Math.max(2, nw - Math.round(2.4 * u)), Math.max(1, Math.round(0.75 * u)));
      ctx.fillRect(nx + Math.round(1.1 * u), ny + Math.round(3.7 * u), Math.max(2, nw - Math.round(3.2 * u)), Math.max(1, Math.round(0.75 * u)));
      // Wax pin/seal dot
      ctx.fillStyle = n.seal;
      ctx.fillRect(nx + Math.round(nw * 0.44), ny + Math.round(0.5 * u), Math.max(2, Math.round(1.4 * u)), Math.max(2, Math.round(1.4 * u)));
    }

    // Pitched rain-shelter shingle roof over the Quest Board
    const roofW = boardW + Math.round(6 * u);
    const roofH = Math.round(5.2 * u);
    const roofX = Math.round(cx - roofW / 2);
    const roofY = boardY - roofH + Math.round(1.2 * u);

    ctx.fillStyle = pal.frameDark;
    ctx.fillRect(roofX - 1, roofY + Math.round(1.2 * u), roofW + 2, roofH);
    ctx.fillStyle = pal.roof;
    ctx.fillRect(roofX, roofY + Math.round(1.4 * u), roofW, roofH - Math.round(1.2 * u));
    ctx.fillStyle = pal.roofHi;
    ctx.fillRect(roofX + Math.round(2 * u), roofY, roofW - Math.round(4 * u), Math.round(2.4 * u));

    // Biome roof flourishes (golden crest, moss tufts, alpine snow drift, or glowing caldera runes)
    if (pal.capSnow) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(roofX + Math.round(1.5 * u), roofY - Math.round(0.5 * u), roofW - Math.round(3 * u), Math.round(2.1 * u));
      ctx.fillStyle = '#dbeafe';
      ctx.fillRect(roofX + Math.round(4 * u), roofY + Math.round(1.3 * u), Math.round(6 * u), Math.round(1.1 * u));
      ctx.fillRect(roofX + roofW - Math.round(11 * u), roofY + Math.round(1.3 * u), Math.round(5 * u), Math.round(1.1 * u));
    } else if (pal.capMoss) {
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(roofX + Math.round(3 * u), roofY + Math.round(0.2 * u), Math.round(7 * u), Math.round(1.5 * u));
      ctx.fillRect(roofX + roofW - Math.round(12 * u), roofY + Math.round(0.4 * u), Math.round(6 * u), Math.round(1.4 * u));
    } else if (pal.emberRune) {
      const runeAlpha = 0.65 + 0.35 * Math.sin(now / 380);
      ctx.fillStyle = `rgba(251, 146, 60, ${runeAlpha.toFixed(2)})`;
      ctx.fillRect(cx - Math.round(4 * u), roofY + Math.round(2.4 * u), Math.round(8 * u), Math.round(1.2 * u));
    }
    // Center metal crest / emblem on the gable ridge
    ctx.fillStyle = pal.trim;
    ctx.fillRect(cx - Math.round(2.2 * u), roofY + Math.round(1.4 * u), Math.round(4.4 * u), Math.round(2.4 * u));

    // Warm hanging brass lantern off the right eave post
    const lanX = roofX + roofW - Math.round(1.5 * u);
    const lanY = roofY + roofH + Math.round(0.5 * u);
    const flicker = 0.88 + 0.12 * Math.sin(now / 180 + npc.y);
    const lanR = Math.round(10 * u * flicker);
    const lanGlow = this.getGlowSprite(`quest_board_lantern:${pal.glow}`, [
      [0, pal.glow],
      [1, 'rgba(255, 190, 80, 0)']
    ]);
    ctx.drawImage(lanGlow, lanX - lanR, lanY + Math.round(2.5 * u) - lanR, lanR * 2, lanR * 2);

    // Lantern bracket & glowing amber pane
    ctx.fillStyle = '#292524';
    ctx.fillRect(lanX - Math.round(2.2 * u), lanY - Math.round(0.8 * u), Math.round(3.6 * u), Math.round(1.1 * u));
    ctx.fillRect(lanX - Math.round(1.6 * u), lanY + Math.round(0.3 * u), Math.round(3.2 * u), Math.round(4.2 * u));
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(lanX - Math.round(0.9 * u), lanY + Math.round(1.1 * u), Math.round(1.8 * u), Math.round(2.4 * u));

    ctx.restore();
  }

  private drawQuestMarkerBadge(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    detail: NpcQuestMarkerDetail,
    now: number,
    compact: boolean
  ): void {
    const isMain = detail.storyLine === 'main';
    const isTurnin = detail.kind === 'turnin';
    const isHunt = detail.storyLine === 'hunt';
    const symbol = detail.kind === 'available' ? '!' : '?';

    ctx.save();
    if (isMain) {
      const r = compact ? 5.3 : 10.5;
      const pulse = 0.5 + 0.5 * Math.sin(now / 260);
      // Radiant golden aura around Main Story crest
      ctx.beginPath();
      ctx.arc(cx, cy, r + (compact ? 1.8 + pulse * 1.4 : 3.2 + pulse * 2.4), 0, Math.PI * 2);
      ctx.fillStyle = isTurnin
        ? `rgba(74, 222, 128, ${compact ? 0.28 : 0.24})`
        : `rgba(250, 204, 21, ${compact ? 0.34 : 0.28})`;
      ctx.fill();

      // 4-point regal diamond crest
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r, cy);
      ctx.closePath();
      ctx.fillStyle = isTurnin ? '#4ade80' : '#fde047';
      ctx.fill();
      ctx.lineWidth = compact ? 1.4 : 2.2;
      ctx.strokeStyle = isTurnin ? '#fde047' : '#78350f';
      ctx.stroke();

      if (!compact) {
        ctx.beginPath();
        ctx.moveTo(cx, cy - (r + 1.5));
        ctx.lineTo(cx + (r + 1.5), cy);
        ctx.lineTo(cx, cy + (r + 1.5));
        ctx.lineTo(cx - (r + 1.5), cy);
        ctx.closePath();
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(20, 14, 6, 0.88)';
        ctx.stroke();
      }

      ctx.font = compact ? '900 8px system-ui, sans-serif' : '900 13.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#181008';
      ctx.fillText(symbol, cx, cy + 0.5);
    } else {
      const r = compact ? 4.4 : 8.5;
      const bg = isTurnin
        ? '#4ade80'
        : detail.kind === 'available'
          ? isHunt
            ? '#fb923c'
            : '#facc15'
          : '#cbd5e1';
      const border = isTurnin
        ? '#14532d'
        : detail.kind === 'available'
          ? isHunt
            ? '#7c2d12'
            : '#78350f'
          : '#334155';

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = compact ? 1.2 : 2;
      ctx.strokeStyle = border;
      ctx.stroke();

      ctx.font = compact ? '900 7.5px system-ui, sans-serif' : 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#14110d';
      ctx.fillText(symbol, cx, cy + 0.5);
    }
    ctx.restore();
  }

  private renderMinimap(ctx: CanvasRenderingContext2D, viewW: number, viewH: number): void {
    if (!this.map || !this.snapshot || !this.self) {
      this.lastMinimapBounds = null;
      return;
    }
    const now = performance.now();
    const isProceduralRift = Boolean(this.map.isProceduralRift);
    const hasTopBanner = Boolean(this.snapshot.pq || this.snapshot.rift);

    if (isProceduralRift) {
      const totalTiles = this.map.width * this.map.height;
      if (this.exploredRiftZoneId !== this.map.id || !this.exploredRiftMask || this.exploredRiftMask.length !== totalTiles) {
        this.exploredRiftZoneId = this.map.id;
        this.exploredRiftMask = new Uint8Array(totalTiles);
        this.exploredRiftCount = 0;
        this.exploredRiftLastPx = -999;
        this.exploredRiftLastPy = -999;
      }
      const px = Math.round(this.self.x);
      const py = Math.round(this.self.y);
      if (px !== this.exploredRiftLastPx || py !== this.exploredRiftLastPy) {
        this.exploredRiftLastPx = px;
        this.exploredRiftLastPy = py;
        const revealR = 6;
        const mapW = this.map.width;
        const mapH = this.map.height;
        const mask = this.exploredRiftMask;
        for (let dy = -revealR; dy <= revealR; dy++) {
          const ty = py + dy;
          if (ty < 0 || ty >= mapH) continue;
          const rowOff = ty * mapW;
          for (let dx = -revealR; dx <= revealR; dx++) {
            if (dx * dx + dy * dy > revealR * revealR + 4) continue;
            const tx = px + dx;
            if (tx >= 0 && tx < mapW) {
              const idx = rowOff + tx;
              if (mask[idx] === 0) {
                mask[idx] = 1;
                this.exploredRiftCount++;
              }
            }
          }
        }
      }
    }

    const isCompactLandscape = viewH <= 500;
    const isTablet = viewW >= 768 && !isCompactLandscape;
    const radarBox = computeFixedMinimapBox(viewW, viewH, this.minimapScale);
    const w = radarBox.width;
    const h = radarBox.height;
    const scale = radarBox.tilePx;
    const worldW = this.map.width * scale;
    const worldH = this.map.height * scale;
    const headerH = isCompactLandscape ? 13 : 15;
    const pad = isTablet ? 14 : 8;

    let x0: number;
    let y0: number;
    if (isTablet) {
      const topBarWidth = 680;
      const hasSideGutter = (viewW - topBarWidth) / 2 >= w + pad + 6;
      x0 = Math.max(pad, viewW - w - pad);
      y0 = hasSideGutter ? 14 : hasTopBanner ? 210 : 124;
    } else {
      const safeRight = this.hudSafeRight;
      const safeTop = this.hudSafeTop;
      x0 = Math.max(pad, viewW - w - (safeRight + pad));
      if (isCompactLandscape) {
        y0 = Math.max(8, safeTop + 6);
      } else {
        y0 = safeTop + (hasTopBanner ? 128 : 48);
      }
    }

    const mapY0 = y0 + headerH;
    const frameX = x0 - 3;
    const frameY = y0 - 3;
    const frameW = w + 6;
    const frameH = headerH + h + 6;
    this.lastMinimapBounds = { x: frameX, y: frameY, w: frameW, h: frameH };

    // Smooth player-centered radar camera (clamped to map borders on big zones, centered on small zones/interiors)
    const selfVisual = this.smoothPos.get(this.self.id) ?? { x: this.self.x, y: this.self.y };
    const originX =
      worldW <= w
        ? x0 + (w - worldW) * 0.5
        : x0 - Math.max(0, Math.min(worldW - w, (selfVisual.x + 0.5) * scale - w * 0.5));
    const originY =
      worldH <= h
        ? mapY0 + (h - worldH) * 0.5
        : mapY0 - Math.max(0, Math.min(worldH - h, (selfVisual.y + 0.5) * scale - h * 0.5));
    const toX = (tx: number) => originX + tx * scale;
    const toY = (ty: number) => originY + ty * scale;

    ctx.save();
    // Outer beveled medieval panel frame (ALWAYS identical size across every zone & interior!)
    ctx.fillStyle = 'rgba(13, 10, 8, 0.92)';
    ctx.fillRect(frameX, frameY, frameW, frameH);
    ctx.strokeStyle = isProceduralRift ? 'rgba(245, 158, 11, 0.8)' : 'rgba(212, 169, 82, 0.72)';
    ctx.lineWidth = 1.25;
    ctx.strokeRect(frameX + 0.5, frameY + 0.5, frameW - 1, frameH - 1);

    // Header strip: Zone Name + tappable MAP badge
    ctx.fillStyle = 'rgba(28, 21, 14, 0.94)';
    ctx.fillRect(x0 - 2, y0 - 2, w + 4, headerH + 1);
    ctx.fillStyle = 'rgba(212, 169, 82, 0.35)';
    ctx.fillRect(x0 - 2, mapY0 - 1, w + 4, 1);

    const mapBadgeW = 24;
    const mapBadgeH = headerH - 3;
    const mapBadgeX = x0 + w - mapBadgeW;
    const mapBadgeY = y0;
    ctx.fillStyle = 'rgba(234, 179, 8, 0.2)';
    ctx.fillRect(mapBadgeX, mapBadgeY, mapBadgeW, mapBadgeH);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(mapBadgeX + 0.4, mapBadgeY + 0.4, mapBadgeW - 0.8, mapBadgeH - 0.8);
    ctx.font = '800 7px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fde047';
    ctx.fillText('MAP', mapBadgeX + mapBadgeW / 2, mapBadgeY + mapBadgeH / 2 + 0.4);

    // Clipped zone title on the left of header (auto-fits longer zone names cleanly beside MAP pill)
    const maxTitleW = Math.max(24, w - mapBadgeW - 4);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0 - 1, maxTitleW, headerH);
    ctx.clip();
    let titleFontPx = isCompactLandscape ? 8 : 8.5;
    ctx.font = `700 ${titleFontPx}px system-ui, sans-serif`;
    const measuredW = ctx.measureText(this.map.name).width;
    if (measuredW > maxTitleW - 2) {
      titleFontPx = Math.max(6.8, Number(((titleFontPx * (maxTitleW - 2)) / measuredW).toFixed(1)));
      ctx.font = `700 ${titleFontPx}px system-ui, sans-serif`;
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f5e7c4';
    ctx.fillText(this.map.name, x0 + 1, y0 + headerH * 0.45);
    ctx.restore();

    // Cache full-zone terrain tiles at consistent radar tilePx resolution
    const mmKey = `${this.map.id}:${this.map.width}x${this.map.height}:${scale.toFixed(2)}:${isProceduralRift ? this.exploredRiftCount : 'full'}:v3`;
    if (!this.minimapCacheCanvas || this.minimapCacheKey !== mmKey) {
      const mc = this.minimapCacheCanvas ?? document.createElement('canvas');
      mc.width = Math.max(1, Math.ceil(worldW + 1));
      mc.height = Math.max(1, Math.ceil(worldH + 1));
      const mctx = mc.getContext('2d');
      if (mctx) {
        mctx.clearRect(0, 0, mc.width, mc.height);
        const mask = this.exploredRiftMask;
        const mapW = this.map.width;
        const isTown = Boolean(this.map.isSafeZone && !this.map.isInterior);
        for (let y = 0; y < this.map.height; y++) {
          const rowOff = y * mapW;
          for (let x = 0; x < mapW; x++) {
            if (isProceduralRift && (!mask || mask[rowOff + x] === 0)) {
              mctx.fillStyle = '#0a090d';
              mctx.fillRect(x * scale, y * scale, scale + 0.25, scale + 0.25);
              continue;
            }
            const t = this.map.tiles[y][x];
            mctx.fillStyle =
              t === 'wall'
                ? isProceduralRift
                  ? '#1e1924'
                  : isTown
                    ? '#433830'
                    : '#241e1a'
                : t === 'cliff'
                  ? '#574e42'
                  : t === 'tree'
                  ? '#213621'
                  : t === 'water'
                    ? this.map.id === 'obsidian_caldera' || this.map.id === 'caldera_core'
                      ? '#ea580c'
                      : '#25638f'
                    : t === 'fountain'
                      ? '#38bdf8'
                      : t === 'lava_crack'
                        ? '#c2410c'
                        : t === 'sand'
                          ? '#cfa25d'
                          : t === 'snow'
                            ? '#d2e4f2'
                            : t === 'ice'
                              ? '#6db6db'
                              : t === 'floor_crypt'
                                ? '#5c4e48'
                                : t === 'floor_sanctum'
                                  ? '#4d415c'
                                  : t === 'path' || t === 'stone' || t === 'bridge'
                                    ? '#786650'
                                    : '#375938';
            mctx.fillRect(x * scale, y * scale, scale + 0.25, scale + 0.25);
          }
        }
      }
      this.minimapCacheCanvas = mc;
      this.minimapCacheKey = mmKey;
    }

    // Clip everything inside the fixed radar viewport well
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, mapY0, w, h);
    ctx.clip();

    // Deep obsidian radar well backdrop (keeps smaller interiors/zones crisply framed)
    ctx.fillStyle = '#0b0907';
    ctx.fillRect(x0, mapY0, w, h);

    if (this.minimapCacheCanvas) {
      ctx.drawImage(this.minimapCacheCanvas, originX, originY);
    }
    if (worldW < w - 1 || worldH < h - 1) {
      ctx.strokeStyle = 'rgba(212, 169, 82, 0.28)';
      ctx.lineWidth = 0.8;
      ctx.strokeRect(originX + 0.4, originY + 0.4, worldW - 0.8, worldH - 0.8);
    }

    const maskForDots = this.exploredRiftMask;
    const mapWForDots = this.map.width;
    const mapHForDots = this.map.height;
    const isExplored = (tx: number, ty: number) => {
      if (!isProceduralRift) return true;
      const rx = Math.round(tx);
      const ry = Math.round(ty);
      if (rx < 0 || ry < 0 || rx >= mapWForDots || ry >= mapHForDots || !maskForDots) return false;
      return maskForDots[ry * mapWForDots + rx] === 1;
    };

    // Portals: Sky-Cyan for overworld zone exits, warm Amber for building doorways!
    const minimapQuestIcons: Array<{ x: number; y: number; detail: NpcQuestMarkerDetail }> = [];
    const offscreenExits: Array<{ x: number; y: number }> = [];
    for (const p of this.snapshot.portals) {
      if (!isExplored(p.x, p.y)) continue;
      const r = getPortalRect(p);
      const pw = Math.max(3, (r.maxX - r.minX) * scale);
      const ph = Math.max(3, (r.maxY - r.minY) * scale);
      const px = toX(r.minX);
      const py = toY(r.minY);
      const isBuildingDoor = Boolean(
        (p.style === 'door' || isBuildingInteriorZone(p.targetZoneId)) && !this.map.isInterior
      );
      const isLairEntrance = Boolean(p.style === 'lair' && !this.map.isInterior);
      ctx.fillStyle = isBuildingDoor ? '#fbbf24' : isLairEntrance ? '#c084fc' : '#38bdf8';
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = isLairEntrance ? 'rgba(245, 208, 254, 0.92)' : 'rgba(10, 12, 16, 0.85)';
      ctx.lineWidth = isLairEntrance ? 0.9 : 0.7;
      ctx.strokeRect(px, py, pw, ph);

      // Track off-screen overworld zone exits so edge ticks show where East/West/North/South gates lie!
      if (!isBuildingDoor && !isLairEntrance) {
        const cx = px + pw * 0.5;
        const cy = py + ph * 0.5;
        if (cx < x0 + 2 || cx > x0 + w - 2 || cy < mapY0 + 2 || cy > mapY0 + h - 2) {
          offscreenExits.push({ x: cx, y: cy });
        }
      }

      // Surface indoor NPC quest badges right on the building doorway on the minimap!
      if (isBuildingDoor) {
        const interiorMeta = ZONE_METADATA[p.targetZoneId];
        if (interiorMeta) {
          let bestDoorDetail: NpcQuestMarkerDetail | null = null;
          for (const indoorNpc of interiorMeta.npcs) {
            const det = getNpcQuestMarkerDetail(this.self, indoorNpc.id);
            if (!det || det.kind === 'progress') continue;
            if (
              !bestDoorDetail ||
              (det.storyLine === 'main' && bestDoorDetail.storyLine !== 'main') ||
              (det.storyLine === bestDoorDetail.storyLine && det.kind === 'turnin' && bestDoorDetail.kind !== 'turnin')
            ) {
              bestDoorDetail = det;
            }
          }
          if (bestDoorDetail) {
            minimapQuestIcons.push({
              x: toX((r.minX + r.maxX) * 0.5),
              y: toY((r.minY + r.maxY) * 0.5),
              detail: bestDoorDetail
            });
          }
        }
      }
    }

    const shrineDot = Math.max(2.8, scale * 0.95);
    for (const s of this.snapshot.shrines ?? []) {
      if (s.used || !isExplored(s.x, s.y)) continue;
      ctx.fillStyle = s.kind === 'shrine_frenzy' ? '#f97316' : s.kind === 'shrine_fortune' ? '#facc15' : '#38bdf8';
      ctx.fillRect(toX(s.x), toY(s.y), shrineDot, shrineDot);
    }

    const nodeDot = Math.max(2.4, scale * 0.85);
    for (const n of this.snapshot.resourceNodes ?? []) {
      ctx.fillStyle =
        n.kind === 'fishing_spot'
          ? '#38bdf8'
          : n.kind === 'campfire'
            ? '#ff9933'
            : n.kind === 'anvil'
              ? '#f43f5e'
              : n.kind === 'ore_vein'
                ? '#fb923c'
                : n.kind === 'cauldron'
                  ? '#22c55e'
                  : n.kind === 'herb_patch'
                    ? '#86efac'
                    : n.kind === 'rune_altar' || n.kind === 'rune_essence_rock'
                      ? '#c084fc'
                      : n.kind === 'fletching_bench'
                        ? '#2dd4bf'
                        : n.kind === 'crafting_bench'
                          ? '#fbbf24'
                          : n.kind === 'wayfaring_course'
                            ? '#34d399'
                            : n.kind === 'farm_plot'
                              ? '#a3e635'
                              : n.kind === 'ranch_pen'
                                ? '#fb923c'
                                : '#7ae362';
      ctx.fillRect(toX(n.x), toY(n.y), nodeDot, nodeDot);
    }

    for (const ch of this.snapshot.pqBonusChests ?? []) {
      if (ch.opened) continue;
      ctx.fillStyle = '#fde047';
      ctx.fillRect(toX(ch.x), toY(ch.y), shrineDot, shrineDot);
    }

    const mobDot = Math.max(2.4, scale * 0.82);
    for (const m of this.snapshot.monsters) {
      if (!isExplored(m.x, m.y)) continue;
      ctx.fillStyle = m.isBoss
        ? '#ffd54f'
        : m.isSuperior
          ? '#e879f9'
          : m.isTreasureGoblin
            ? '#fde047'
            : m.isElite
              ? '#c084fc'
              : '#e05a4f';
      const sz = m.isBoss || m.isSuperior || m.isElite ? mobDot + 0.9 : mobDot;
      ctx.fillRect(toX(m.x), toY(m.y), sz, sz);
    }

    // Live Zone NPCs: warm gold-cream dots (and amber noticeboard squares for Town Quest Boards!) + actionable ! / ? badges
    const npcR = Math.max(2.0, Math.min(3.0, scale * 0.54));
    for (const npc of this.snapshot.npcs) {
      if (!isExplored(npc.x, npc.y)) continue;
      const nx = toX(npc.x + 0.5);
      const ny = toY(npc.y + 0.5);
      if (npc.role === 'quest_board') {
        const bw = Math.max(4.6, npcR * 2.2);
        const bh = Math.max(3.6, npcR * 1.7);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(nx - bw / 2 - 0.8, ny - bh / 2 - 0.8, bw + 1.6, bh + 1.6);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(nx - bw / 2, ny - bh / 2, bw, bh);
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(nx - bw * 0.32, ny - bh * 0.25, bw * 0.64, bh * 0.5);
      } else {
        ctx.beginPath();
        ctx.arc(nx, ny, npcR, 0, Math.PI * 2);
        ctx.fillStyle = '#f5de98';
        ctx.fill();
        ctx.lineWidth = 0.9;
        ctx.strokeStyle = 'rgba(12, 10, 8, 0.9)';
        ctx.stroke();
      }

      const det = this.getEffectiveNpcMarker(npc);
      if (det && det.kind !== 'progress') {
        minimapQuestIcons.push({ x: nx, y: ny, detail: det });
      }
    }

    // Other players (party cyan, guild gold, adventurers emerald)
    const playerDot = Math.max(3.0, Math.min(4.6, scale * 0.95));
    for (const pl of this.snapshot.players) {
      if (pl.id === this.self.id) continue;
      const isPartyMate = Boolean(pl.partyId && this.self.partyId && pl.partyId === this.self.partyId);
      const isGuildMate = !isPartyMate && Boolean(pl.guildId && this.self.guildId && pl.guildId === this.self.guildId);
      const sz = isPartyMate ? playerDot + 0.6 : playerDot;
      const pxPos = toX(pl.x + 0.5) - sz * 0.5;
      const pyPos = toY(pl.y + 0.5) - sz * 0.5;
      if (isPartyMate || isGuildMate) {
        ctx.fillStyle = 'rgba(10, 10, 12, 0.85)';
        ctx.fillRect(pxPos - 0.8, pyPos - 0.8, sz + 1.6, sz + 1.6);
      }
      ctx.fillStyle = isPartyMate ? '#38bdf8' : isGuildMate ? '#facc15' : '#63d988';
      ctx.fillRect(pxPos, pyPos, sz, sz);
    }

    // Crisp cyan rim ticks for off-screen overworld zone exit portals
    for (const ex of offscreenExits) {
      const exX = Math.max(x0 + 2, Math.min(x0 + w - 2, ex.x));
      const exY = Math.max(mapY0 + 2, Math.min(mapY0 + h - 2, ex.y));
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(exX - 1.5, exY - 1.5, 3, 3);
    }

    // Draw actionable minimap quest ! / ? icons (clamped cleanly to radar border when off-screen!)
    minimapQuestIcons.sort((a, b) => {
      const rank = (d: NpcQuestMarkerDetail) =>
        (d.storyLine === 'main' ? 10 : d.storyLine === 'hunt' ? 2 : 0) + (d.kind === 'turnin' ? 4 : 1);
      return rank(a.detail) - rank(b.detail);
    });
    for (const qi of minimapQuestIcons) {
      const isOffscreen = qi.x < x0 + 5 || qi.x > x0 + w - 5 || qi.y < mapY0 + 5 || qi.y > mapY0 + h - 5;
      const clampedX = Math.max(x0 + 6, Math.min(x0 + w - 6, qi.x));
      const clampedY = Math.max(mapY0 + 6, Math.min(mapY0 + h - 6, qi.y));
      if (isOffscreen) {
        ctx.save();
        ctx.globalAlpha = 0.88;
        this.drawQuestMarkerBadge(ctx, clampedX, clampedY, qi.detail, now, true);
        ctx.restore();
      } else {
        this.drawQuestMarkerBadge(ctx, clampedX, clampedY, qi.detail, now, true);
      }
    }

    // Active universal navigation beacon marker on the radar (clamps to rim with directional arrow if off-screen!)
    const tourBeacon = this.getActiveNavigationBeacon();
    if (tourBeacon) {
      const pulse = 0.5 + 0.5 * Math.sin(now / 240);
      const bx = toX(tourBeacon.x + 0.5);
      const by = toY(tourBeacon.y + 0.5);
      const beaconOffscreen = bx < x0 + 5 || bx > x0 + w - 5 || by < mapY0 + 5 || by > mapY0 + h - 5;
      if (beaconOffscreen) {
        const cx = x0 + w * 0.5;
        const cy = mapY0 + h * 0.5;
        const angle = Math.atan2(by - cy, bx - cx);
        const rimX = Math.max(x0 + 6, Math.min(x0 + w - 6, bx));
        const rimY = Math.max(mapY0 + 6, Math.min(mapY0 + h - 6, by));
        ctx.save();
        ctx.translate(rimX, rimY);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(4.4 + pulse * 1.1, 0);
        ctx.lineTo(-2.8, -3.2);
        ctx.lineTo(-1.4, 0);
        ctx.lineTo(-2.8, 3.2);
        ctx.closePath();
        ctx.fillStyle = tourBeacon.color;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#0b0907';
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.strokeStyle = tourBeacon.color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(bx, by, 3.6 + pulse * 2.4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(bx - 1.5, by - 1.5, 3, 3);
      }
    }

    // Self Player Directional Facing Arrow (drawn last so you NEVER lose yourself!)
    {
      const sx = toX(selfVisual.x + 0.5);
      const sy = toY(selfVisual.y + 0.5);
      const aim = this.getAimVector();
      const angle = Math.atan2(aim.aimY, aim.aimX);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(4.8, 0);
      ctx.lineTo(-3.2, -3.1);
      ctx.lineTo(-1.5, 0);
      ctx.lineTo(-3.2, 3.1);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = '#0f0c09';
      ctx.stroke();
      ctx.restore();
    }

    // End radar well clip
    ctx.restore();

    // Subtle crisp inner frame border + North compass pip at top-center of radar well
    ctx.strokeStyle = 'rgba(212, 169, 82, 0.24)';
    ctx.lineWidth = 0.75;
    ctx.strokeRect(x0 + 0.4, mapY0 + 0.4, w - 0.8, h - 0.8);

    ctx.restore();
  }

  private getBiomeVisualTheme(): {
    skyTop: string;
    skyMid: string;
    skyBot: string;
    cloudMain: string;
    cloudShade: string;
    isletTop: string;
    isletRock: string;
    lipTop: string;
    soilBand: string;
    cliffLight: string;
    cliffMid: string;
    cliffDark: string;
    vineColor: string | null;
    moteColor: string;
    aurora: boolean;
    stars: boolean;
  } {
    const id = this.map?.id ?? 'valenhold';
    if (id === 'frostpeak_summit' || id === 'glacier_ridge') {
      return {
        skyTop: '#0b1930',
        skyMid: '#183761',
        skyBot: '#2f628f',
        cloudMain: 'rgba(186, 230, 253, 0.24)',
        cloudShade: 'rgba(100, 155, 200, 0.16)',
        isletTop: '#dbeafe',
        isletRock: '#334e6b',
        lipTop: '#e0f2fe',
        soilBand: '#7dd3fc',
        cliffLight: '#5a8ab0',
        cliffMid: '#375c7d',
        cliffDark: '#1d3652',
        vineColor: '#bae6fd',
        moteColor: 'rgba(224, 242, 254, 0.72)',
        aurora: true,
        stars: true
      };
    }
    if (id === 'sunscorched_dunes' || id === 'mirage_canyon') {
      return {
        skyTop: '#4c2618',
        skyMid: '#94522a',
        skyBot: '#d9964e',
        cloudMain: 'rgba(254, 215, 170, 0.24)',
        cloudShade: 'rgba(180, 96, 48, 0.16)',
        isletTop: '#d4944e',
        isletRock: '#7a4224',
        lipTop: '#e8b96b',
        soilBand: '#b56e35',
        cliffLight: '#9c5c30',
        cliffMid: '#754120',
        cliffDark: '#4d2914',
        vineColor: null,
        moteColor: 'rgba(254, 240, 138, 0.48)',
        aurora: false,
        stars: false
      };
    }
    if (id === 'ironpeak' || id === 'ironpeak_depths') {
      return {
        skyTop: '#1a2333',
        skyMid: '#334157',
        skyBot: '#5b6c82',
        cloudMain: 'rgba(203, 213, 225, 0.22)',
        cloudShade: 'rgba(100, 116, 139, 0.16)',
        isletTop: '#64748b',
        isletRock: '#334155',
        lipTop: '#7d8694',
        soilBand: '#565d69',
        cliffLight: '#595f6b',
        cliffMid: '#3f444f',
        cliffDark: '#262930',
        vineColor: '#fb923c',
        moteColor: 'rgba(226, 232, 240, 0.42)',
        aurora: false,
        stars: false
      };
    }
    if (isTutorialZoneId(id)) {
      return {
        skyTop: '#16355c',
        skyMid: '#2b6b96',
        skyBot: '#6cb2cf',
        cloudMain: 'rgba(255, 249, 232, 0.34)',
        cloudShade: 'rgba(125, 191, 224, 0.22)',
        isletTop: '#4c9e57',
        isletRock: '#4b5a69',
        lipTop: '#5cb362',
        soilBand: '#7a5838',
        cliffLight: '#6b7785',
        cliffMid: '#4c5763',
        cliffDark: '#2f3842',
        vineColor: '#86efac',
        moteColor: 'rgba(254, 240, 138, 0.68)',
        aurora: false,
        stars: false
      };
    }
    if (id === 'mirrorlake' || id === 'starlight_cove' || id === 'starlight_shoals') {
      return {
        skyTop: '#102542',
        skyMid: '#1f4b73',
        skyBot: '#3d7da1',
        cloudMain: 'rgba(186, 230, 253, 0.24)',
        cloudShade: 'rgba(56, 122, 166, 0.18)',
        isletTop: '#3e7d4b',
        isletRock: '#384c5e',
        lipTop: '#4c9452',
        soilBand: '#6e4f34',
        cliffLight: '#566473',
        cliffMid: '#3c4854',
        cliffDark: '#242d36',
        vineColor: '#4ade80',
        moteColor: 'rgba(186, 230, 253, 0.65)',
        aurora: id === 'starlight_cove' || id === 'starlight_shoals',
        stars: true
      };
    }
    if (id === 'obsidian_caldera' || id === 'caldera_core') {
      return {
        skyTop: '#16080b',
        skyMid: '#3b1113',
        skyBot: '#7c2414',
        cloudMain: 'rgba(251, 146, 60, 0.22)',
        cloudShade: 'rgba(127, 29, 29, 0.24)',
        isletTop: '#33262b',
        isletRock: '#1c1417',
        lipTop: '#3f3036',
        soilBand: '#291e22',
        cliffLight: '#3f3238',
        cliffMid: '#261d22',
        cliffDark: '#140e12',
        vineColor: '#f97316',
        moteColor: 'rgba(251, 146, 60, 0.72)',
        aurora: false,
        stars: true
      };
    }
    if (
      id === 'ruins' ||
      id === 'vanguard_camp' ||
      id === 'cinder_flats' ||
      id === 'foundry_approach' ||
      id === 'slag_trenches' ||
      id === 'lair_cinder_vault' ||
      id === 'lair_slag_kiln' ||
      id === 'lair_ash_reliquary' ||
      id === 'sunken_catacombs' ||
      id === 'bonechill_barrows' ||
      id === 'ironfang_fortress' ||
      id === 'ashen_citadel' ||
      id.startsWith('pq_') ||
      id.startsWith('rift_') ||
      id.startsWith('trial_')
    ) {
      return {
        skyTop: '#181024',
        skyMid: '#2d1b36',
        skyBot: '#4d272c',
        cloudMain: 'rgba(168, 128, 178, 0.17)',
        cloudShade: 'rgba(92, 46, 62, 0.16)',
        isletTop: '#4c3e52',
        isletRock: '#291e2e',
        lipTop: '#5c5361',
        soilBand: '#3f3845',
        cliffLight: '#494150',
        cliffMid: '#332c38',
        cliffDark: '#1d1821',
        vineColor: '#f97316',
        moteColor: 'rgba(251, 146, 60, 0.56)',
        aurora: false,
        stars: true
      };
    }
    // Default Highland Floating Sanctuary (Valenhold Haven, Whispering Meadows, Whisperwood Grove)
    return {
      skyTop: '#1d446b',
      skyMid: '#387199',
      skyBot: '#74abc4',
      cloudMain: 'rgba(240, 248, 255, 0.44)',
      cloudShade: 'rgba(130, 178, 210, 0.28)',
      isletTop: '#468249',
      isletRock: '#4b5563',
      lipTop: '#4a9140',
      soilBand: '#704b2d',
      cliffLight: '#635d56',
      cliffMid: '#4a4540',
      cliffDark: '#2e2b27',
      vineColor: '#48913f',
      moteColor: 'rgba(255, 248, 200, 0.55)',
      aurora: false,
      stars: false
    };
  }

  /**
   * Draws a rich, biome-matched atmospheric parallax sky, distant floating islets,
   * drifting clouds, and ambient motes around the floating zone instead of black void.
   */
  private drawZoneBackdrop(
    ctx: CanvasRenderingContext2D,
    viewW: number,
    viewH: number,
    now: number
  ): void {
    if (this.map?.isInterior) {
      ctx.save();
      const id = this.map.id;
      const isBank = id === 'valenhold_bank';
      const isSalon = id === 'valenhold_salon';
      const isWizard = id === 'valenhold_wizard_tower';
      const isFortress = id === 'valenhold_knight_fortress';
      const isArchery = id === 'valenhold_archery_tower';
      const isPetSanctuary = id === 'valenhold_pet_sanctuary';
      const isLibrary = id === 'valenhold_library';
      const isEmeraldLair = id === 'lair_slime_crack' || id === 'lair_whisper_hollow';
      const isBlightLair = id === 'lair_blight_burrow' || id === 'lair_spider_hollow';
      const isQuarryLair = id === 'lair_prospector_shaft';
      const bgKey = `in:${id}`;
      if (!this.backdropCacheCanvas || this.backdropCacheKey !== bgKey) {
        const bc = this.backdropCacheCanvas ?? document.createElement('canvas');
        bc.width = 256;
        bc.height = 256;
        const bctx = bc.getContext('2d');
        if (bctx) {
          const bg = bctx.createRadialGradient(128, 128, 30, 128, 128, 180);
          bg.addColorStop(
            0,
            isWizard || isLibrary
              ? '#1d1c3d'
              : isBlightLair
                ? '#201830'
                : isEmeraldLair
                  ? '#142b20'
                  : isQuarryLair
                    ? '#1e222b'
                    : isFortress
                      ? '#23262e'
                      : isArchery || isPetSanctuary
                        ? '#1a291f'
                        : isBank
                          ? '#29201a'
                          : isSalon
                            ? '#26182c'
                            : '#261b14'
          );
          bg.addColorStop(
            0.65,
            isWizard || isLibrary
              ? '#111026'
              : isBlightLair
                ? '#130e1e'
                : isEmeraldLair
                  ? '#0c1a13'
                  : isQuarryLair
                    ? '#12151c'
                    : isFortress
                      ? '#14161c'
                      : isArchery || isPetSanctuary
                        ? '#101a14'
                        : isBank
                          ? '#171210'
                          : isSalon
                            ? '#170f1d'
                            : '#16100c'
          );
          bg.addColorStop(1, '#0b090d');
          bctx.fillStyle = bg;
          bctx.fillRect(0, 0, 256, 256);
        }
        this.backdropCacheCanvas = bc;
        this.backdropCacheKey = bgKey;
      }
      ctx.drawImage(this.backdropCacheCanvas, 0, 0, viewW, viewH);

      // Subtle floating dust / starlight motes in the rafters around the room
      ctx.fillStyle = isWizard
        ? 'rgba(125, 211, 252, 0.34)'
        : isLibrary
          ? 'rgba(253, 224, 71, 0.28)'
          : isArchery || isPetSanctuary
            ? 'rgba(134, 239, 172, 0.28)'
            : 'rgba(253, 224, 148, 0.24)';
      for (let i = 0; i < 16; i++) {
        const mx = (((hash2d(i, 83, 211) % 1000) / 1000) * viewW + Math.sin(now * 0.0008 + i * 2.1) * 14 + viewW) % viewW;
        const my = (((hash2d(i, 97, 251) % 1000) / 1000) * viewH - now * (0.005 + (i % 3) * 0.003) % viewH + viewH) % viewH;
        ctx.fillRect(Math.round(mx), Math.round(my), 2, 2);
      }
      ctx.restore();
      return;
    }

    const theme = this.getBiomeVisualTheme();
    ctx.save();

    // 1. Sky-to-horizon atmospheric gradient (cached 1x256 vertical ramp — zero per-frame gradient allocations!)
    const skyKey = `sky:${theme.skyTop}:${theme.skyMid}:${theme.skyBot}`;
    if (!this.backdropCacheCanvas || this.backdropCacheKey !== skyKey) {
      const bc = this.backdropCacheCanvas ?? document.createElement('canvas');
      bc.width = 4;
      bc.height = 256;
      const bctx = bc.getContext('2d');
      if (bctx) {
        const skyGrad = bctx.createLinearGradient(0, 0, 0, 256);
        skyGrad.addColorStop(0, theme.skyTop);
        skyGrad.addColorStop(0.55, theme.skyMid);
        skyGrad.addColorStop(1, theme.skyBot);
        bctx.fillStyle = skyGrad;
        bctx.fillRect(0, 0, 4, 256);
      }
      this.backdropCacheCanvas = bc;
      this.backdropCacheKey = skyKey;
    }
    ctx.drawImage(this.backdropCacheCanvas, 0, 0, viewW, viewH);

    // 2. Subtle twilight stars / high-altitude aurora curtains where biome fits
    if (theme.stars) {
      ctx.fillStyle = '#f0f8ff';
      for (let i = 0; i < 36; i++) {
        const sx = ((hash2d(i, 11, 73) % 1000) / 1000) * viewW;
        const sy = ((hash2d(i, 29, 97) % 720) / 1000) * viewH;
        const twinkle = 0.35 + 0.55 * Math.abs(Math.sin(now * 0.0016 + i * 1.9));
        ctx.globalAlpha = twinkle;
        const sz = i % 5 === 0 ? 2 : 1.5;
        ctx.fillRect(Math.round(sx), Math.round(sy), sz, sz);
      }
      ctx.globalAlpha = 1;
    }
    if (theme.aurora) {
      ctx.save();
      ctx.globalAlpha = 0.16;
      for (let band = 0; band < 2; band++) {
        const grad = ctx.createLinearGradient(0, viewH * (0.08 + band * 0.14), viewW, viewH * (0.28 + band * 0.14));
        grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        grad.addColorStop(0.35, band === 0 ? 'rgba(52, 211, 153, 0.85)' : 'rgba(167, 139, 250, 0.75)');
        grad.addColorStop(0.7, 'rgba(56, 189, 248, 0.8)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        const baseY = viewH * (0.14 + band * 0.16);
        ctx.moveTo(0, baseY);
        for (let x = 0; x <= viewW; x += 64) {
          const wave = Math.sin(x * 0.006 + now * 0.0005 + band * 2.1) * 18;
          ctx.lineTo(x, baseY + wave);
        }
        ctx.lineTo(viewW, baseY + 54);
        ctx.lineTo(0, baseY + 54);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. Distant floating mini-islets evenly distributed in the deep parallax vista
    const wrapW = Math.max(960, viewW + 280);
    const wrapH = Math.max(640, viewH + 180);
    const pCamX = this.camX * 0.12;
    const pCamY = this.camY * 0.09;
    ctx.save();
    ctx.globalAlpha = 0.56;
    const isletCount = 9;
    for (let i = 0; i < isletCount; i++) {
      const jitterX = ((hash2d(i, 41, 131) % 100) / 100) * 0.65;
      const seedX = (i + 0.15 + jitterX) / isletCount;
      const seedY = ((i * 0.618034 + (hash2d(i, 67, 193) % 100) / 350) % 1);
      const ix = (((seedX * wrapW - pCamX) % wrapW) + wrapW) % wrapW - 120;
      const iy = (((seedY * wrapH - pCamY) % wrapH) + wrapH) % wrapH - 60 + Math.sin(now * 0.0008 + i * 1.7) * 4;
      const iw = 42 + (i % 3) * 24;
      const ih = 15 + (i % 2) * 9;
      // Tapered rocky underside
      ctx.fillStyle = theme.isletRock;
      ctx.beginPath();
      ctx.moveTo(ix, iy + 6);
      ctx.lineTo(ix + iw, iy + 6);
      ctx.lineTo(ix + iw * 0.74, iy + ih + 15);
      ctx.lineTo(ix + iw * 0.48, iy + ih + 25);
      ctx.lineTo(ix + iw * 0.22, iy + ih + 13);
      ctx.closePath();
      ctx.fill();
      // Top terrain cap + tiny silhouette pine tufts on green islets
      ctx.fillStyle = theme.isletTop;
      ctx.fillRect(Math.round(ix - 2), Math.round(iy), Math.round(iw + 4), 7);
      if (i % 2 === 0 && !theme.stars) {
        ctx.fillRect(Math.round(ix + iw * 0.22), Math.round(iy - 7), 6, 7);
        ctx.fillRect(Math.round(ix + iw * 0.22 + 2), Math.round(iy - 10), 2, 3);
        ctx.fillRect(Math.round(ix + iw * 0.65), Math.round(iy - 5), 5, 5);
      }
    }
    ctx.restore();

    // 4. Slow-drifting layered pixel clouds evenly stratified across the sky horizon
    const cloudDrift = now * 0.008;
    const cloudCount = 15;
    for (let i = 0; i < cloudCount; i++) {
      const jitterX = ((hash2d(i, 3, 53) % 100) / 100) * 0.55;
      const seedX = (i + 0.2 + jitterX) / cloudCount;
      const seedY = ((i * 0.381966 + (hash2d(i, 17, 89) % 100) / 400) % 1);
      const speedMult = 0.65 + (i % 3) * 0.35;
      const cx = (((seedX * wrapW - this.camX * 0.18 + cloudDrift * speedMult) % wrapW) + wrapW) % wrapW - 150;
      const cy = (((seedY * wrapH - this.camY * 0.12) % wrapH) + wrapH) % wrapH - 60;
      const cw = 78 + (i % 4) * 32;
      const ch = 18 + (i % 3) * 7;
      ctx.fillStyle = theme.cloudShade;
      ctx.fillRect(Math.round(cx + 8), Math.round(cy + ch * 0.52), Math.round(cw - 12), Math.round(ch * 0.6));
      ctx.fillStyle = theme.cloudMain;
      ctx.fillRect(Math.round(cx), Math.round(cy + 4), Math.round(cw), Math.round(ch * 0.7));
      ctx.fillRect(Math.round(cx + cw * 0.16), Math.round(cy - 6), Math.round(cw * 0.46), Math.round(ch * 0.8));
      ctx.fillRect(Math.round(cx + cw * 0.52), Math.round(cy - 3), Math.round(cw * 0.34), Math.round(ch * 0.7));
    }

    // 5. Drifting ambient atmospheric motes (sunlit pollen / embers / snowflakes)
    ctx.fillStyle = theme.moteColor;
    for (let i = 0; i < 24; i++) {
      const mx = (((hash2d(i, 83, 211) % 1000) / 1000 * viewW + now * (0.01 + (i % 3) * 0.006)) % viewW);
      const my = (((hash2d(i, 97, 251) % 1000) / 1000 * viewH + Math.sin(now * 0.0015 + i) * 16 + viewH) % viewH);
      ctx.fillRect(Math.round(mx), Math.round(my), 2, 2);
    }

    ctx.restore();
  }

  /**
   * Gives every zone a handcrafted floating-island silhouette with layered rocky cliff strata
   * beneath the south edge, stepped earthy/stone side bevels along west/east/north borders,
   * soft cloud drop-shadow, and cascading mini-waterfalls where water meets the island rim!
   *
   * Always baked at fixed 32px native tile pixel resolution (matching the 32x32 tile atlas)
   * so large maps stay well inside iOS Safari's GPU canvas area budget (~3.2MP vs ~22.7MP)
   * and never need to re-bake when camera zoom changes.
   */
  private ensureTerrainCache(): number {
    const ts = 32;
    if (!this.map) return ts;
    const key = `${this.map.id}|${this.map.width}|${this.map.height}|${ts}`;
    if (this.terrainCacheCanvas && this.terrainCacheKey === key) return ts;
    this.terrainStageKey = '';
    this.terrainStageRect = null;

    const mapW = this.map.width * ts;
    const mapH = this.map.height * ts;
    const padX = Math.max(48, Math.ceil(ts * 1.4));
    const padTop = Math.max(40, Math.ceil(ts * 1.2));
    const padBottom = Math.max(96, Math.ceil(ts * 2.8));

    const canvas = this.terrainCacheCanvas ?? document.createElement('canvas');
    canvas.width = mapW + padX * 2;
    canvas.height = mapH + padTop + padBottom;
    const cctx = canvas.getContext('2d');
    if (!cctx) return ts;

    cctx.clearRect(0, 0, canvas.width, canvas.height);
    cctx.save();
    cctx.translate(padX, padTop);
    cctx.imageSmoothingEnabled = false;

    this.terrainAnimatedTiles = [];
    this.terrainWaterUnderlayTiles = [];
    this.terrainWaterfalls = [];

    // Bake static floating-island rim / interior cutaway frame (deferring animated waterfalls)
    this.drawFloatingIslandDepth(cctx, ts, 0, true);

    const tileAtlas = this.atlas.tileAtlas;
    const sceneryAtlas = this.atlas.sceneryAtlas;
    const isValenhold = this.map.id === 'valenhold';
    const isCaldera = this.map.id === 'obsidian_caldera' || this.map.id === 'caldera_core';
    const isMeadows =
      this.map.id === 'meadows' ||
      this.map.id === 'meadows_quarry' ||
      this.map.id === 'sunbrook_crossing' ||
      this.map.id === 'highland_watch' ||
      isTutorialZoneId(this.map.id) ||
      this.map.id === 'briarwood_thicket' ||
      this.map.id === 'briarwood_chapel_grounds' ||
      this.map.id === 'blightwood_outskirts' ||
      this.map.id === 'blightwood_glade' ||
      this.map.id === 'goblin_outpost' ||
      this.map.id === 'frontier_outpost' ||
      this.map.id === 'ironfang_timberlands';

    const zoneBuildings = getZoneBuildings(this.map.id);
    const buildingBaseSet = new Set<string>();
    const buildingApronSet = new Set<string>();
    const steppingStoneWalkBuildings: typeof zoneBuildings = [];
    for (const b of zoneBuildings) {
      for (let bx = b.x; bx < b.x + b.w; bx++) {
        buildingBaseSet.add(`${bx},${b.y + b.h - 1}`);
        if (isValenhold) {
          buildingApronSet.add(`${bx},${b.y + b.h}`);
        }
      }
      // Step-out doorway connector: Valenhold buildings join cobblestone plazas; rural/coastal cottages either
      // bridge cleanly via stepping stones to an adjacent stone square/dirt road or open onto a cozy trail tile!
      const doorTileX = b.x + Math.floor(b.w / 2);
      if (isValenhold) {
        buildingApronSet.add(`${doorTileX},${b.y + b.h + 1}`);
      } else {
        const southTile = this.map.tiles[b.y + b.h + 1]?.[doorTileX];
        const apronRaw = this.map.tiles[b.y + b.h]?.[doorTileX];
        if (apronRaw === 'grass' && (southTile === 'stone' || southTile === 'path')) {
          steppingStoneWalkBuildings.push(b);
        } else if (apronRaw === 'grass') {
          buildingApronSet.add(`${doorTileX},${b.y + b.h}`);
          buildingApronSet.add(`${doorTileX},${b.y + b.h + 1}`);
        }
      }
    }

    const buildingGroundMap = buildBuildingFootprintGroundMap(
      this.map.tiles,
      this.map.width,
      this.map.height,
      zoneBuildings,
      isValenhold,
      buildingApronSet
    );

    const effectiveGroundAt = (gx: number, gy: number): TileType | null => {
      if (!this.map || gy < 0 || gy >= this.map.height || gx < 0 || gx >= this.map.width) return null;
      const raw = this.map.tiles[gy][gx];
      const cellKey = `${gx},${gy}`;
      const buildingGround = buildingGroundMap.get(cellKey);
      if (buildingGround) {
        return buildingGround;
      }
      if (buildingApronSet.has(cellKey) && raw === 'grass') {
        return isValenhold ? 'stone' : 'path';
      }
      if (isValenhold && raw === 'wall') {
        return 'stone';
      }
      return raw;
    };
    const isGrassGround = (t: TileType | null): boolean => t === 'grass' || t === 'tree';
    const isDirtGround = (t: TileType | null): boolean => t === 'path';
    const isSandGround = (t: TileType | null): boolean => t === 'sand';
    const isSnowGround = (t: TileType | null): boolean => t === 'snow';
    const isWaterOrBridge = (t: TileType | null): boolean => t === 'water' || t === 'bridge';

    if (!this.map.isInterior) {
      // Choose authentic surface masonry per location type:
      // - civic: fitted medieval flagstones for walled towns & stone harbor quays
      // - quarry: rough-hewn fractured granite bedrock for mountain/cliff ore outcrops
      // - ruin: weathered, cracked, moss-creviced ancient stonework for sanctuaries & ruins
      const mid = this.map.id;
      const stoneStyle: OrganicStoneStyle =
        isValenhold || mid === 'tutorial_harbor'
          ? 'civic'
          : mid === 'tutorial_grove' ||
              mid === 'meadows' ||
              mid === 'meadows_quarry' ||
              mid === 'sunbrook_crossing' ||
              mid === 'highland_watch' ||
              mid === 'ironpeak' ||
              mid === 'ironpeak_depths' ||
              mid === 'frostpeak_summit' ||
              mid === 'glacier_ridge'
            ? 'quarry'
            : 'ruin';

      // 1A. Continuous domain-warped 16-bit organic pixel-art ground with 128x128 seamless sheets
      //     and transparent curved water cutouts so animated water shines right through curved shores!
      const organicImg = buildOrganicTerrainImageData(cctx, {
        width: this.map.width,
        height: this.map.height,
        isValenhold,
        isCaldera,
        stoneStyle,
        effectiveGroundAt
      });
      cctx.putImageData(organicImg, padX, padTop);

      // 1B. Record animated water underlay tiles (+ 1-tile shore ring for curved cutouts) & draw crisp architectural tiles on top
      for (let y = 0; y < this.map.height; y++) {
        for (let x = 0; x < this.map.width; x++) {
          const groundTile = effectiveGroundAt(x, y);
          if (!groundTile) continue;

          // Any tile touching water/bridge needs animated water drawn behind the curved shoreline cutout
          let needsWaterUnderlay = isWaterOrBridge(groundTile);
          if (!needsWaterUnderlay) {
            for (let dy = -1; dy <= 1 && !needsWaterUnderlay; dy++) {
              for (let dx = -1; dx <= 1; dx++) {
                if (isWaterOrBridge(effectiveGroundAt(x + dx, y + dy))) {
                  needsWaterUnderlay = true;
                  break;
                }
              }
            }
          }
          if (needsWaterUnderlay) {
            const isShoreLandAt = (gx: number, gy: number): boolean => {
              if (!this.map || gy < 0 || gy >= this.map.height || gx < 0 || gx >= this.map.width) return false;
              const t = this.map.tiles[gy][gx];
              return t !== 'water' && t !== 'bridge' && t !== 'cliff' && t !== 'fountain';
            };
            const nLand = isShoreLandAt(x, y - 1);
            const sLand = isShoreLandAt(x, y + 1);
            const hasShore = nLand || sLand || isShoreLandAt(x - 1, y) || isShoreLandAt(x + 1, y);
            this.terrainWaterUnderlayTiles.push({
              x,
              y,
              hasShore,
              nLand,
              sLand,
              hSeed: hash2d(x, y, 617)
            });
          }

          if (groundTile === 'water') {
            this.terrainAnimatedTiles.push({ x, y, tile: 'water' });
          } else if (groundTile === 'lava_crack') {
            this.terrainAnimatedTiles.push({ x, y, tile: 'lava_crack' });
          }

          if (isArchitecturalOverlayTile(groundTile)) {
            if (groundTile === 'fountain') {
              // Keep our fine-scale 128x128 cobblestone ground beneath the animated fountain!
            } else if (groundTile === 'bridge') {
              // Subtle grounded dock shadow on water below wooden piers & bridges
              cctx.fillStyle = 'rgba(12, 32, 48, 0.34)';
              cctx.fillRect(x * ts + 1, y * ts + ts - 1, ts - 1, 4);
              const variants = tileAtlas.variants.get('bridge');
              if (variants && variants.length > 0) {
                const tileImg = variants[hash2d(x, y, 17) % variants.length];
                cctx.drawImage(tileImg, x * ts, y * ts, ts + 0.5, ts + 0.5);
              }
            } else if (groundTile === 'cliff' && y > 0 && y < this.map.height - 1 && (x === 0 || x === this.map.width - 1)) {
              const sideVars = x === 0 ? tileAtlas.cliffWest : tileAtlas.cliffEast;
              const tileImg = sideVars[hash2d(x, y, 17) % sideVars.length];
              cctx.drawImage(tileImg, x * ts, y * ts, ts + 0.5, ts + 0.5);
            } else {
              const variants = tileAtlas.variants.get(groundTile);
              if (variants && variants.length > 0) {
                const tileImg = variants[hash2d(x, y, 17) % variants.length];
                cctx.drawImage(tileImg, x * ts, y * ts, ts + 0.5, ts + 0.5);
              }
            }
          }

          // Subtle grounded south-facing elevation cast shadows below cliffs & stone walls
          if (y > 0 && groundTile !== 'cliff' && groundTile !== 'wall' && groundTile !== 'water') {
            const northRaw = this.map.tiles[y - 1]?.[x];
            if (northRaw === 'cliff') {
              cctx.fillStyle = 'rgba(18, 14, 10, 0.24)';
              cctx.fillRect(x * ts, y * ts, ts + 0.5, Math.round(ts * 0.16));
              cctx.fillStyle = 'rgba(18, 14, 10, 0.11)';
              cctx.fillRect(x * ts, y * ts + Math.round(ts * 0.16), ts + 0.5, Math.round(ts * 0.14));
            } else if (northRaw === 'wall' && !isValenhold && !buildingBaseSet.has(`${x},${y - 1}`)) {
              cctx.fillStyle = 'rgba(18, 14, 10, 0.18)';
              cctx.fillRect(x * ts, y * ts, ts + 0.5, Math.round(ts * 0.14));
            }
          }

          if (isMeadows && groundTile === 'grass') {
            const decoRoll = hash2d(x, y, 919) % 100;
            if (decoRoll < 3) {
              const fernPool = sceneryAtlas.propVariants.get('fern');
              const fern =
                fernPool && fernPool.length > 0
                  ? fernPool[hash2d(x, y, 911) % fernPool.length]
                  : sceneryAtlas.props.get('fern');
              if (fern) {
                const jx = (hash2d(x, y, 929) % 9) - 4;
                const jy = (hash2d(x, y, 937) % 9) - 4;
                const dx = Math.round(x * ts + jx);
                const dy = Math.round(y * ts + jy);
                if ((hash2d(x, y, 953) & 1) === 1) {
                  cctx.save();
                  cctx.translate(dx + ts, dy);
                  cctx.scale(-1, 1);
                  cctx.drawImage(fern, 0, 0, ts, ts);
                  cctx.restore();
                } else {
                  cctx.drawImage(fern, dx, dy, ts, ts);
                }
              }
            } else if (decoRoll === 5) {
              const flwRoll = hash2d(x, y, 331) % 5;
              const flwKind = flwRoll === 0 ? 'flowers_red' : flwRoll % 2 === 1 ? 'flowers_gold' : 'flowers_blue';
              const flwPool = sceneryAtlas.propVariants.get(flwKind);
              const flw =
                flwPool && flwPool.length > 0
                  ? flwPool[hash2d(x, y, 967) % flwPool.length]
                  : sceneryAtlas.props.get(flwKind);
              if (flw) {
                const jx = (hash2d(x, y, 941) % 9) - 4;
                const jy = (hash2d(x, y, 947) % 9) - 4;
                const dx = Math.round(x * ts + jx);
                const dy = Math.round(y * ts + jy);
                if ((hash2d(x, y, 971) & 1) === 1) {
                  cctx.save();
                  cctx.translate(dx + ts, dy);
                  cctx.scale(-1, 1);
                  cctx.drawImage(flw, 0, 0, ts, ts);
                  cctx.restore();
                } else {
                  cctx.drawImage(flw, dx, dy, ts, ts);
                }
              }
            }
          }
        }
      }
    } else {
      // Bespoke 16-bit architectural floors, woven carpets, wainscoted walls & arched sunlit windows for buildings;
      // subterranean micro-lairs fall through to the crisp cave/cellar tile renderer below.
      const bakedBuildingInterior = renderBuildingInteriorArchitecture(
        cctx,
        this.map,
        ts,
        (ax, ay, tile) => {
          this.terrainAnimatedTiles.push({ x: ax, y: ay, tile });
        }
      );

      if (!bakedBuildingInterior) {
        const drawAutoEdge = (
          x: number,
          y: number,
          overlays: EdgeOverlaySet,
          matches: (neighbor: TileType | null) => boolean,
          cornerAlsoMatches?: (neighbor: TileType | null) => boolean
        ): void => {
          const nt = effectiveGroundAt(x, y - 1);
          const st = effectiveGroundAt(x, y + 1);
          const wt = effectiveGroundAt(x - 1, y);
          const et = effectiveGroundAt(x + 1, y);
          const n = matches(nt);
          const s = matches(st);
          const w = matches(wt);
          const e = matches(et);
          const nc = n || Boolean(cornerAlsoMatches?.(nt));
          const sc = s || Boolean(cornerAlsoMatches?.(st));
          const wc = w || Boolean(cornerAlsoMatches?.(wt));
          const ec = e || Boolean(cornerAlsoMatches?.(et));
          const dx = x * ts;
          const dy = y * ts;
          const dw = ts + 0.5;
          if (n) cctx.drawImage(overlays.n, dx, dy, dw, dw);
          if (s) cctx.drawImage(overlays.s, dx, dy, dw, dw);
          if (w) cctx.drawImage(overlays.w, dx, dy, dw, dw);
          if (e) cctx.drawImage(overlays.e, dx, dy, dw, dw);
          if ((n && wc) || (w && nc)) cctx.drawImage(overlays.inNW, dx, dy, dw, dw);
          if ((n && ec) || (e && nc)) cctx.drawImage(overlays.inNE, dx, dy, dw, dw);
          if ((s && wc) || (w && sc)) cctx.drawImage(overlays.inSW, dx, dy, dw, dw);
          if ((s && ec) || (e && sc)) cctx.drawImage(overlays.inSE, dx, dy, dw, dw);
          if (!n && !w && matches(effectiveGroundAt(x - 1, y - 1))) cctx.drawImage(overlays.nw, dx, dy, dw, dw);
          if (!n && !e && matches(effectiveGroundAt(x + 1, y - 1))) cctx.drawImage(overlays.ne, dx, dy, dw, dw);
          if (!s && !w && matches(effectiveGroundAt(x - 1, y + 1))) cctx.drawImage(overlays.sw, dx, dy, dw, dw);
          if (!s && !e && matches(effectiveGroundAt(x + 1, y + 1))) cctx.drawImage(overlays.se, dx, dy, dw, dw);
        };

        for (let y = 0; y < this.map.height; y++) {
          for (let x = 0; x < this.map.width; x++) {
            const groundTile = effectiveGroundAt(x, y);
            if (!groundTile) continue;

            if (groundTile === 'fountain') {
              const stoneVars = tileAtlas.variants.get('stone');
              if (stoneVars && stoneVars.length > 0) {
                cctx.drawImage(stoneVars[hash2d(x, y, 17) % stoneVars.length], x * ts, y * ts, ts + 0.5, ts + 0.5);
              }
            } else if (groundTile === 'water') {
              this.terrainAnimatedTiles.push({ x, y, tile: 'water' });
            } else {
              const variants = tileAtlas.variants.get(groundTile);
              if (variants && variants.length > 0) {
                const tileImg = variants[hash2d(x, y, 17) % variants.length];
                cctx.drawImage(tileImg, x * ts, y * ts, ts + 0.5, ts + 0.5);
              }
              if (groundTile === 'lava_crack') {
                this.terrainAnimatedTiles.push({ x, y, tile: 'lava_crack' });
              }
            }

            if (groundTile === 'sand') {
              drawAutoEdge(x, y, tileAtlas.grassOverSand, isGrassGround);
              drawAutoEdge(x, y, tileAtlas.snowOverDirt, isSnowGround);
            } else if (groundTile === 'path') {
              drawAutoEdge(x, y, tileAtlas.sandOverDirt, isSandGround, isGrassGround);
              drawAutoEdge(x, y, tileAtlas.grassOverDirt, isGrassGround);
              drawAutoEdge(x, y, tileAtlas.snowOverDirt, isSnowGround);
            } else if (groundTile === 'stone') {
              drawAutoEdge(x, y, tileAtlas.sandOverStone, isSandGround);
              drawAutoEdge(x, y, tileAtlas.dirtOverStone, isDirtGround, isGrassGround);
              drawAutoEdge(x, y, tileAtlas.grassOverStone, isGrassGround);
              drawAutoEdge(x, y, tileAtlas.snowOverStone, isSnowGround);
            } else if (groundTile === 'grass' || groundTile === 'tree') {
              drawAutoEdge(x, y, tileAtlas.snowOverGrass, isSnowGround);
            } else if (groundTile === 'ice') {
              drawAutoEdge(x, y, tileAtlas.snowOverIce, isSnowGround);
            }
          }
        }
      }
    }

    // Subtle organic coastal sea-oats, tide shells & meadow tufts scattered organically (zero grid alignment!)
    const drawPixelSeamTuft = (px0: number, py0: number, coastal: boolean): void => {
      cctx.fillStyle = coastal ? '#446e29' : '#3a6121';
      cctx.fillRect(px0, py0 + 3, 4, 1);
      cctx.fillStyle = coastal ? '#68993d' : '#5b8f34';
      cctx.fillRect(px0, py0 + 1, 1, 2);
      cctx.fillRect(px0 + 2, py0 + 1, 1, 2);
      cctx.fillRect(px0 + 3, py0 + 2, 1, 1);
      cctx.fillStyle = coastal ? '#d1bf75' : '#85bd4d';
      cctx.fillRect(px0 - 1, py0, 1, 1);
      cctx.fillRect(px0 + 2, py0, 1, 1);
      if (coastal) {
        cctx.fillRect(px0 + 4, py0 + 1, 1, 1);
      }
    };

    if (!this.map.isInterior) {
      for (let y = 1; y < this.map.height - 1; y++) {
        for (let x = 1; x < this.map.width - 1; x++) {
          const g = effectiveGroundAt(x, y);
          if (g !== 'sand') continue;
          const nearGrass =
            isGrassGround(effectiveGroundAt(x, y - 1)) ||
            isGrassGround(effectiveGroundAt(x, y + 1)) ||
            isGrassGround(effectiveGroundAt(x - 1, y)) ||
            isGrassGround(effectiveGroundAt(x + 1, y));
          if (nearGrass && hash2d(x, y, 733) % 3 === 0) {
            const ox = x * ts + 5 + (hash2d(x, y, 739) % 20);
            const oy = y * ts + 5 + (hash2d(x, y, 743) % 20);
            drawPixelSeamTuft(ox, oy, true);
          }

          const nearWater =
            effectiveGroundAt(x - 1, y) === 'water' ||
            effectiveGroundAt(x + 1, y) === 'water' ||
            effectiveGroundAt(x, y - 1) === 'water' ||
            effectiveGroundAt(x, y + 1) === 'water';
          if (nearWater) {
            const shellRoll = hash2d(x, y, 787) % 10;
            const sx = x * ts + 8 + (hash2d(x, y, 797) % 16);
            const sy = y * ts + 8 + (hash2d(x, y, 809) % 16);
            if (shellRoll < 2) {
              cctx.fillStyle = '#a88958';
              cctx.fillRect(sx, sy + 2, 4, 1);
              cctx.fillStyle = '#f2e6cf';
              cctx.fillRect(sx, sy + 1, 4, 1);
              cctx.fillRect(sx + 1, sy, 2, 1);
              cctx.fillStyle = '#fff9ed';
              cctx.fillRect(sx + 1, sy, 1, 1);
            } else if (shellRoll === 3) {
              cctx.fillStyle = '#8f744c';
              cctx.fillRect(sx, sy + 2, 3, 1);
              cctx.fillStyle = '#bfa375';
              cctx.fillRect(sx, sy + 1, 3, 1);
              cctx.fillStyle = '#e0caa0';
              cctx.fillRect(sx, sy + 1, 1, 1);
            }
          }
        }
      }
    }

    // Hand-laid sandstone stepping-stone garden walkways for coastal/rural cottages facing stone plazas!
    for (const b of steppingStoneWalkBuildings) {
      const doorTileX = b.x + Math.floor(b.w / 2);
      const walkX = doorTileX * ts;
      const walkY = (b.y + b.h) * ts;
      const slabs: Array<[number, number, number, number]> = [
        [walkX + 8, walkY + 3, 16, 7],
        [walkX + 5, walkY + 13, 13, 6],
        [walkX + 14, walkY + 17, 13, 6],
        [walkX + 7, walkY + 24, 18, 7]
      ];
      for (const [sx, sy, sw, sh] of slabs) {
        // Warm mossy earth bed around each stepping stone
        cctx.fillStyle = '#474037';
        cctx.fillRect(sx - 1, sy, sw + 2, sh + 1);
        cctx.fillStyle = '#8c8274';
        cctx.fillRect(sx, sy, sw, sh);
        cctx.fillStyle = '#aca293';
        cctx.fillRect(sx + 1, sy, sw - 2, 1);
        cctx.fillStyle = '#665e53';
        cctx.fillRect(sx, sy + sh - 1, sw, 1);
      }
      // Flanking tiny lawn tufts kissing the stepping stones
      drawPixelSeamTuft(walkX + 2, walkY + 10, false);
      drawPixelSeamTuft(walkX + 26, walkY + 8, false);
      drawPixelSeamTuft(walkX + 2, walkY + 22, false);
    }

    // Subtle directional eastward cast shadow + grounded base foliage hugging building foundations (zero floating oval or detached step!)
    if (zoneBuildings.length > 0) {
      for (const b of zoneBuildings) {
        const baseY = (b.y + b.h) * ts;
        const leftWallX = Math.round(b.x * ts);
        const rightWallX = Math.round((b.x + b.w) * ts);
        const castTopY = Math.round((b.y + 0.65) * ts);
        const castH = Math.max(8, baseY - castTopY + 1);

        // Directional top-left sunlight ground cast shadow hugging right wall (never floating underneath the center!)
        cctx.fillStyle = 'rgba(16, 12, 9, 0.16)';
        cctx.fillRect(rightWallX - 1, castTopY, 5, castH);
        cctx.fillStyle = 'rgba(16, 12, 9, 0.08)';
        cctx.fillRect(rightWallX + 4, castTopY + 3, 3, Math.max(4, castH - 2));

        // Grounded corner grass & meadow tufts kissing the stone foundation of rural/coastal buildings
        if (!isValenhold) {
          drawPixelSeamTuft(leftWallX - 2, baseY - 2, false);
          drawPixelSeamTuft(leftWallX + 8, baseY, false);
          drawPixelSeamTuft(rightWallX - 12, baseY, false);
          drawPixelSeamTuft(rightWallX - 2, baseY - 2, false);
        }
      }
    }

    // Bake static groundLayer props (wildflower patches, ferns, shipwreck debris, arcane floor circles, courtyard carpets)
    const groundProps = this.getMapProps();
    if (groundProps) {
      const groundKindCount = new Map<string, number>();
      const mapHashSeed = this.map.id.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 17);
      for (const prop of groundProps) {
        if (!prop.groundLayer) continue;
        const kindIdx = groundKindCount.get(prop.kind) ?? 0;
        groundKindCount.set(prop.kind, kindIdx + 1);
        const seedX = Math.round(prop.x * 13);
        const seedY = Math.round(prop.y * 17);
        const variantPool = sceneryAtlas.propVariants.get(prop.kind);
        const kindOffset = hash2d(mapHashSeed, prop.kind.length * 19 + prop.kind.charCodeAt(0), 73);
        const img =
          variantPool && variantPool.length > 0
            ? variantPool[(kindOffset + kindIdx) % variantPool.length]
            : sceneryAtlas.props.get(prop.kind);
        if (img) {
          const canMirrorGround =
            prop.kind === 'wreck_debris' ||
            prop.kind === 'fern' ||
            prop.kind === 'flowers_gold' ||
            prop.kind === 'flowers_blue' ||
            prop.kind === 'flowers_red' ||
            prop.kind === 'lily_pads';
          const flipGround = canMirrorGround && (hash2d(seedX, seedY, 97) & 1) === 1;
          if (prop.kind === 'wreck_debris') {
            const mult = prop.scaleTiles ?? 1;
            const drawW = Math.round((img.width / 32) * ts * mult);
            const drawH = Math.round((img.height / 32) * ts * mult);
            const dx = Math.round((prop.x + 0.5) * ts - drawW / 2);
            const dy = Math.round((prop.y + 0.5) * ts - drawH / 2);
            if (flipGround) {
              cctx.save();
              cctx.translate(dx + drawW, dy);
              cctx.scale(-1, 1);
              cctx.drawImage(img, 0, 0, drawW, drawH);
              cctx.restore();
            } else {
              cctx.drawImage(img, dx, dy, drawW, drawH);
            }
          } else {
            const span = (prop.scaleTiles ?? 1) * ts;
            const dx = Math.round(prop.x * ts);
            const dy = Math.round(prop.y * ts);
            if (flipGround) {
              cctx.save();
              cctx.translate(dx + span, dy);
              cctx.scale(-1, 1);
              cctx.drawImage(img, 0, 0, span, span);
              cctx.restore();
            } else {
              cctx.drawImage(img, dx, dy, span, span);
            }
          }
        }
      }
    }

    cctx.restore();
    this.terrainCacheCanvas = canvas;
    this.terrainCacheKey = key;
    this.terrainCachePadX = padX;
    this.terrainCachePadTop = padTop;
    return ts;
  }

  private drawFloatingIslandDepth(
    ctx: CanvasRenderingContext2D,
    ts: number,
    now: number,
    bakeMode = false
  ): void {
    if (!this.map) return;
    const mapW = this.map.width * ts;
    const mapH = this.map.height * ts;

    if (this.map.isInterior) {
      // Crisp 16-bit architectural timber & chiseled stone cutaway frame around building interiors
      const frame = Math.max(10, Math.round(ts * 0.28));
      const plinth = Math.max(14, Math.round(ts * 0.4));
      const id = this.map.id;
      const isBank = id === 'valenhold_bank';
      const isWizard = id === 'valenhold_wizard_tower';
      const isFortress = id === 'valenhold_knight_fortress';
      const isArchery = id === 'valenhold_archery_tower';
      const isPetSanctuary = id === 'valenhold_pet_sanctuary';
      const isLibrary = id === 'valenhold_library';
      const trimOuter = isWizard
        ? '#131229'
        : isLibrary
          ? '#11182c'
          : isFortress
            ? '#151820'
            : isArchery || isPetSanctuary
              ? '#142117'
              : isBank
                ? '#1c1816'
                : '#1b110b';
      const trimMid = isWizard
        ? '#3a3e6b'
        : isLibrary
          ? '#263a66'
          : isFortress
            ? '#4c5461'
            : isPetSanctuary
              ? '#34593c'
              : isArchery
                ? '#46543d'
                : isBank
                  ? '#524943'
                  : '#5e381d';
      const trimGold = isWizard
        ? '#818cf8'
        : isLibrary
          ? '#f5c542'
          : isFortress
            ? '#dc2626'
            : isPetSanctuary
              ? '#86efac'
              : isArchery
                ? '#4ade80'
                : isBank
                  ? '#d9a441'
                  : '#9c6533';
      const skirtHi = isWizard
        ? '#5b6199'
        : isLibrary
          ? '#3b5791'
          : isFortress
            ? '#6c7585'
            : isPetSanctuary
              ? '#4f7a58'
              : isArchery
                ? '#5f7350'
                : isBank
                  ? '#6b6058'
                  : '#734a28';
      ctx.save();
      // Soft grounding drop shadow beneath the cutaway interior diorama
      ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
      ctx.beginPath();
      ctx.roundRect(-frame - 8, -frame + 8, mapW + (frame + 8) * 2, mapH + frame + plinth + 14, 12);
      ctx.fill();
      // Heavy stone/timber exterior wall rim + south plinth base
      ctx.fillStyle = trimOuter;
      ctx.fillRect(-frame - 3, -frame - 3, mapW + (frame + 3) * 2, mapH + frame + plinth + 6);
      ctx.fillStyle = trimMid;
      ctx.fillRect(-frame, -frame, mapW + frame * 2, mapH + frame + plinth);
      // Warm gilded architectural molding bevel
      ctx.strokeStyle = trimGold;
      ctx.lineWidth = 2;
      ctx.strokeRect(-frame + 2, -frame + 2, mapW + frame * 2 - 4, mapH + frame + plinth - 4);
      // Chiseled dark mortar line separating interior wall from south masonry skirt
      ctx.fillStyle = '#291c14';
      ctx.fillRect(-frame + 2, mapH, mapW + frame * 2 - 4, plinth - 3);
      ctx.fillStyle = skirtHi;
      ctx.fillRect(-frame + 4, mapH + 2, mapW + frame * 2 - 8, 4);
      ctx.restore();
      return;
    }

    const theme = this.getBiomeVisualTheme();

    ctx.save();

    // 1. Soft floating-island drop shadow suspended over the clouds below
    const shadowPad = Math.round(ts * 0.58);
    ctx.fillStyle = 'rgba(7, 13, 24, 0.34)';
    ctx.beginPath();
    ctx.roundRect(-shadowPad * 0.65, ts * 0.5, mapW + shadowPad * 1.3, mapH + ts * 1.95, 24);
    ctx.fill();

    // 2. North edge subtle overhanging turf/rock cornice so the top border has rounded depth
    const northThickness = Math.max(9, Math.round(ts * 0.26));
    for (let x = 0; x < this.map.width; x++) {
      const topTile = this.map.tiles[0][x];
      const isOpenRoad = topTile === 'path' || topTile === 'stone' || topTile === 'sand' || topTile === 'snow';
      const jut = isOpenRoad ? 2 : 4 + (hash2d(x, 0, 41) % 7);
      ctx.fillStyle = isOpenRoad ? theme.soilBand : theme.cliffDark;
      ctx.fillRect(x * ts - 1, -northThickness - jut, ts + 2, northThickness + jut + 2);
      ctx.fillStyle = isOpenRoad ? theme.cliffLight : theme.lipTop;
      ctx.fillRect(x * ts, -northThickness - jut + 2, ts + 1, Math.max(5, northThickness - 1));
    }

    // 3. West & East stepped 3D floating-island rocky cliff rims (organic jutting strata & turf lip!)
    const baseSideW = Math.max(14, Math.round(ts * 0.44));
    for (let y = 0; y < this.map.height; y++) {
      const wy = y * ts;
      const isBottomCorner = y === this.map.height - 1;

      // West border tile
      const wTile = this.map.tiles[y][0];
      const wOpen =
        wTile === 'path' || wTile === 'sand' || wTile === 'snow' || (wTile === 'stone' && this.map.id === 'ruins');
      const wJut = wOpen ? 0 : 4 + (hash2d(0, y, 59) % 13);
      const wW = wOpen ? Math.round(baseSideW * 0.52) : baseSideW + wJut;
      const wDrop = wOpen ? 10 : 14 + (hash2d(3, y, 107) % 12);

      // Deep dark rocky cliff underbelly dropping slightly below each side ledge
      ctx.fillStyle = theme.cliffDark;
      ctx.beginPath();
      ctx.moveTo(-wW, wy + 2);
      ctx.lineTo(2, wy - 1);
      ctx.lineTo(2, wy + ts + wDrop);
      ctx.lineTo(-Math.round(wW * 0.55), wy + ts + wDrop - 3);
      ctx.lineTo(-wW, wy + ts + 2);
      ctx.closePath();
      ctx.fill();

      // Layered chiseled stone wall + soil shoulder + overhanging turf/path lip
      ctx.fillStyle = wOpen ? theme.soilBand : theme.cliffMid;
      ctx.fillRect(-wW + 3, wy + 1, Math.max(4, wW - 2), ts + Math.round(wDrop * 0.48));
      if (!wOpen) {
        ctx.fillStyle = theme.cliffLight;
        ctx.fillRect(-wW + 4, wy + 4, Math.max(3, Math.round(wW * 0.34)), Math.round(ts * 0.55));
        ctx.fillStyle = theme.soilBand;
        ctx.fillRect(-Math.round(wW * 0.58), wy, Math.round(wW * 0.58) + 1, ts + 2);
        ctx.fillStyle = theme.lipTop;
        const turfW = Math.round(wW * 0.38) + (hash2d(7, y, 223) % 5);
        ctx.fillRect(-turfW, wy, turfW + 1, ts + 1);
      } else {
        // Subtle open-road stone/earth causeway lip inviting the player outward
        ctx.fillStyle = theme.cliffLight;
        ctx.fillRect(-Math.round(wW * 0.55), wy + 1, Math.round(wW * 0.55) + 1, ts - 1);
      }
      if (!isBottomCorner && !wOpen && theme.vineColor && hash2d(11, y, 277) % 3 === 0) {
        ctx.fillStyle = theme.vineColor;
        ctx.fillRect(-wW + 4, wy + ts - 4, 3, 12 + (hash2d(13, y, 311) % 10));
      }

      // East border tile
      const eTile = this.map.tiles[y][this.map.width - 1];
      const eOpen =
        eTile === 'path' || eTile === 'sand' || eTile === 'snow' || (eTile === 'stone' && this.map.id === 'ruins');
      const eJut = eOpen ? 0 : 4 + (hash2d(this.map.width - 1, y, 67) % 13);
      const eW = eOpen ? Math.round(baseSideW * 0.52) : baseSideW + eJut;
      const eDrop = eOpen ? 10 : 14 + (hash2d(5, y, 113) % 12);

      ctx.fillStyle = theme.cliffDark;
      ctx.beginPath();
      ctx.moveTo(mapW - 2, wy - 1);
      ctx.lineTo(mapW + eW, wy + 2);
      ctx.lineTo(mapW + eW, wy + ts + 2);
      ctx.lineTo(mapW + Math.round(eW * 0.55), wy + ts + eDrop - 3);
      ctx.lineTo(mapW - 2, wy + ts + eDrop);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = eOpen ? theme.soilBand : theme.cliffMid;
      ctx.fillRect(mapW, wy + 1, Math.max(4, eW - 3), ts + Math.round(eDrop * 0.48));
      if (!eOpen) {
        ctx.fillStyle = theme.cliffLight;
        ctx.fillRect(mapW + Math.round(eW * 0.45), wy + 4, Math.max(3, Math.round(eW * 0.34)), Math.round(ts * 0.55));
        ctx.fillStyle = theme.soilBand;
        ctx.fillRect(mapW, wy, Math.round(eW * 0.58), ts + 2);
        ctx.fillStyle = theme.lipTop;
        const turfW = Math.round(eW * 0.38) + (hash2d(9, y, 229) % 5);
        ctx.fillRect(mapW, wy, turfW, ts + 1);
      } else {
        ctx.fillStyle = theme.cliffLight;
        ctx.fillRect(mapW, wy + 1, Math.round(eW * 0.55), ts - 1);
      }
      if (!isBottomCorner && !eOpen && theme.vineColor && hash2d(17, y, 283) % 3 === 0) {
        ctx.fillStyle = theme.vineColor;
        ctx.fillRect(mapW + eW - 7, wy + ts - 4, 3, 12 + (hash2d(19, y, 317) % 10));
      }
    }

    // 4. Deep layered 3D floating-island cliff skirt along the South edge!
    const baseCliffH = Math.round(ts * 1.55);
    const lipH = Math.max(7, Math.round(ts * 0.22));
    const soilH = Math.max(10, Math.round(ts * 0.3));
    const bottomRow = this.map.tiles[this.map.height - 1];

    for (let x = 0; x < this.map.width; x++) {
      const tile = bottomRow[x];
      const tx = x * ts;
      const edgeTaper = Math.min(1, Math.min(x + 1, this.map.width - x) / 3.2);
      const jag = (hash2d(x, 99, 137) % Math.max(10, Math.round(ts * 0.55))) - Math.round(ts * 0.14);
      const colH = Math.max(Math.round(ts * 0.85), Math.round((baseCliffH + jag) * (0.68 + 0.32 * edgeTaper)));

      // Dark outer cliff crag silhouette tapering to floating stalactite tips
      ctx.fillStyle = theme.cliffDark;
      ctx.fillRect(tx - 1, mapH - 1, ts + 2, colH);
      // Pointed lower crag tip
      const tipW = Math.round(ts * 0.52);
      const tipH = 6 + (hash2d(x, 77, 173) % 12);
      ctx.fillRect(tx + Math.round((ts - tipW) / 2), mapH + colH - 2, tipW, tipH);

      // Chiseled mid-cliff stone body
      ctx.fillStyle = theme.cliffMid;
      ctx.fillRect(tx + 1, mapH + lipH + soilH - 2, ts - 2, Math.max(8, colH - lipH - soilH - 4));

      // Sunlit rock facet highlight on left/upper strata
      const facetW = Math.round(ts * (0.38 + (hash2d(x, 23, 83) % 25) / 100));
      ctx.fillStyle = theme.cliffLight;
      ctx.fillRect(tx + 2, mapH + lipH + soilH, facetW, Math.max(6, Math.round((colH - lipH - soilH) * 0.52)));

      // Vertical stone crevice line for handcrafted pixel cliff texture
      ctx.fillStyle = theme.cliffDark;
      const crackX = tx + Math.round(ts * 0.62);
      ctx.fillRect(crackX, mapH + lipH + soilH + 2, 2, Math.max(6, colH - lipH - soilH - 10));

      // Topsoil / weathered stone band right under the overhanging lip
      ctx.fillStyle = theme.soilBand;
      ctx.fillRect(tx, mapH + lipH - 2, ts + 1, soilH);

      // Overhanging turf / path / snow / stone top lip
      const lipColor =
        tile === 'water'
          ? '#3b82b8'
          : tile === 'path'
            ? '#8c5e35'
            : tile === 'sand'
              ? '#e8b96b'
              : tile === 'snow' || tile === 'ice'
                ? '#e0f2fe'
                : theme.lipTop;
      ctx.fillStyle = lipColor;
      ctx.fillRect(tx, mapH - 2, ts + 1, lipH);
      // Crisp shadow tucked right beneath the overhang
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.fillRect(tx, mapH + lipH - 2, ts + 1, 3);

      // Cascading animated pixel waterfall if a water tile touches the island rim!
      if (tile === 'water') {
        if (bakeMode) {
          this.terrainWaterfalls.push({ tx, mapH, colH, tipH });
        } else {
          const wfShift = Math.floor((now / 95) % 12);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(tx + 4, mapH, ts - 8, colH + tipH + 8);
          ctx.fillStyle = '#bae6fd';
          for (let wy = wfShift; wy < colH + tipH + 6; wy += 12) {
            ctx.fillRect(tx + 7, mapH + wy, 4, 5);
            ctx.fillRect(tx + ts - 12, mapH + ((wy + 6) % (colH + tipH + 6)), 3, 4);
          }
          // Misty waterfall foam cloud at the bottom
          ctx.fillStyle = 'rgba(224, 242, 254, 0.55)';
          ctx.beginPath();
          ctx.ellipse(tx + ts * 0.5, mapH + colH + tipH + 8, ts * 0.42, 6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (theme.vineColor && hash2d(x, 19, 307) % 4 === 0) {
        // Hanging moss vines / icicles / molten veins dangling down the cliff face
        const vineLen = 14 + (hash2d(x, 31, 401) % 24);
        const vx = tx + 6 + (hash2d(x, 43, 503) % Math.max(4, ts - 12));
        ctx.fillStyle = theme.vineColor;
        ctx.fillRect(vx, mapH + lipH - 1, 3, vineLen);
        ctx.fillRect(vx + 3, mapH + lipH + 4, 2, Math.max(6, vineLen - 8));
      }
    }

    ctx.restore();
  }
}
