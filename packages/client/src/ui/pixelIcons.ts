import type { NpcState } from '@lutik/shared';
import { applyPixelOutline, makeCanvas, px } from '../pixelArt';

export type PixelIconKey =
  // All 13 NPC Role Badges (including every role that previously lacked an emoji!)
  | 'npc_blacksmith'
  | 'npc_pq_guide'
  | 'npc_healer'
  | 'npc_merchant'
  | 'npc_skilling_vendor'
  | 'npc_cook'
  | 'npc_woodsman'
  | 'npc_banker'
  | 'npc_miner'
  | 'npc_slayer_master'
  | 'npc_apothecary'
  | 'npc_explorer'
  | 'npc_exchange_clerk'
  | 'npc_job_instructor'
  | 'npc_stylist'
  | 'npc_pet_keeper'
  | 'npc_librarian'
  | 'npc_quest_board'
  // World Resource Nodes & Enterable Doorways
  | 'node_fish'
  | 'node_fire'
  | 'node_axe'
  | 'node_pickaxe'
  | 'node_anvil'
  | 'node_herb'
  | 'node_cauldron'
  | 'node_rune'
  | 'node_fletch'
  | 'node_craft'
  | 'node_wayfare'
  | 'node_farm'
  | 'node_ranch'
  | 'door_enter'
  // UI, Tutorial, HUD & Modal Pixel Sprites (replacing OS emojis)
  | 'skip'
  | 'sail'
  | 'chat'
  | 'pin'
  | 'lock'
  | 'unlock'
  | 'crown'
  | 'sword_cross'
  | 'shield'
  | 'target'
  | 'trophy'
  | 'medal_gold'
  | 'medal_silver'
  | 'medal_bronze'
  | 'warning'
  | 'star'
  | 'sparkle'
  | 'scroll'
  | 'coin'
  | 'hourglass'
  | 'signpost'
  | 'gear'
  | 'crate'
  | 'horse'
  | 'flag'
  | 'heart'
  | 'sun'
  | 'moon'
  | 'biome_ice'
  | 'biome_volcano'
  | 'biome_desert'
  | 'biome_anchor'
  | 'biome_skull'
  | 'arrow_up'
  | 'arrow_down'
  | 'arrow_left'
  | 'arrow_right'
  | 'play_crest'
  | 'delete_cross'
  | 'music_note'
  | 'plus_crest'
  | 'flame'
  | 'leaf'
  | 'clover'
  | 'compass'
  | 'hammer'
  | 'bell'
  | 'paw'
  | 'mod_badge';

const canvasCache = new Map<PixelIconKey, HTMLCanvasElement>();
const dataUrlCache = new Map<PixelIconKey, string>();

function drawIcon(key: PixelIconKey): HTMLCanvasElement {
  return applyPixelOutline(
    makeCanvas(16, 16, (ctx) => {
    switch (key) {
      case 'npc_blacksmith':
      case 'node_anvil': {
        // Gleaming dark-steel anvil with glowing forge highlight
        px(ctx, 2, 5, '#7c8694', 12, 3);
        px(ctx, 1, 6, '#5c6675', 2, 2);
        px(ctx, 3, 5, '#c2ccd9', 9, 1);
        px(ctx, 5, 8, '#4e5663', 6, 3);
        px(ctx, 3, 11, '#3c434f', 10, 2);
        px(ctx, 4, 11, '#707b8a', 8, 1);
        // Tiny amber forge spark above
        px(ctx, 11, 2, '#fb923c', 2, 2);
        px(ctx, 12, 2, '#fef08a', 1, 1);
        break;
      }
      case 'npc_pq_guide':
      case 'star': {
        // Radiant 16-bit golden crest star
        px(ctx, 7, 1, '#fde047', 2, 14);
        px(ctx, 1, 7, '#fde047', 14, 2);
        px(ctx, 4, 4, '#f59e0b', 8, 8);
        px(ctx, 5, 5, '#fef08a', 6, 6);
        px(ctx, 6, 6, '#ffffff', 3, 3);
        px(ctx, 3, 11, '#d97706', 2, 2);
        px(ctx, 11, 11, '#d97706', 2, 2);
        px(ctx, 3, 3, '#f59e0b', 2, 2);
        px(ctx, 11, 3, '#f59e0b', 2, 2);
        break;
      }
      case 'npc_healer': {
        // Emerald Sanctuary Healing Cross with golden rim
        px(ctx, 5, 2, '#d9a441', 6, 12);
        px(ctx, 2, 5, '#d9a441', 12, 6);
        px(ctx, 6, 3, '#22c55e', 4, 10);
        px(ctx, 3, 6, '#22c55e', 10, 4);
        px(ctx, 7, 4, '#86efac', 2, 8);
        px(ctx, 4, 7, '#86efac', 8, 2);
        break;
      }
      case 'npc_merchant': {
        // Warm leather coin satchel & crimson potion crest
        px(ctx, 5, 2, '#a16207', 6, 2);
        px(ctx, 4, 4, '#ca8a04', 8, 2);
        px(ctx, 3, 6, '#b45309', 10, 7);
        px(ctx, 4, 7, '#d97706', 8, 5);
        px(ctx, 6, 4, '#fde047', 4, 1);
        // Gold coin emblem on front
        px(ctx, 6, 8, '#facc15', 4, 4);
        px(ctx, 7, 9, '#fef9c3', 2, 2);
        break;
      }
      case 'npc_skilling_vendor': {
        // Curved bamboo fishing pole + bobber
        px(ctx, 2, 12, '#78350f', 2, 2);
        px(ctx, 3, 10, '#a16207', 2, 3);
        px(ctx, 5, 8, '#ca8a04', 2, 3);
        px(ctx, 7, 5, '#d97706', 2, 4);
        px(ctx, 9, 3, '#eab308', 3, 2);
        // Fishing line & red-white bobber
        px(ctx, 12, 4, '#e2e8f0', 1, 6);
        px(ctx, 11, 10, '#ef4444', 3, 2);
        px(ctx, 11, 12, '#f8fafc', 3, 2);
        break;
      }
      case 'npc_banker': {
        // Gilded Royal Bank Vault facade & gold coin emblem
        px(ctx, 2, 4, '#d4af37', 12, 2);
        px(ctx, 4, 2, '#fde047', 8, 2);
        px(ctx, 6, 1, '#fef9c3', 4, 1);
        px(ctx, 2, 12, '#cbd5e1', 12, 2);
        // Marble columns
        px(ctx, 3, 6, '#e2e8f0', 2, 6);
        px(ctx, 7, 6, '#e2e8f0', 2, 6);
        px(ctx, 11, 6, '#e2e8f0', 2, 6);
        px(ctx, 5, 6, '#1e293b', 2, 6);
        px(ctx, 9, 6, '#1e293b', 2, 6);
        px(ctx, 7, 8, '#facc15', 2, 2);
        break;
      }
      case 'npc_miner':
      case 'node_pickaxe': {
        // Steel mining pickaxe
        px(ctx, 3, 11, '#78350f', 2, 3);
        px(ctx, 5, 9, '#92400e', 2, 3);
        px(ctx, 7, 7, '#a16207', 2, 3);
        px(ctx, 9, 5, '#b45309', 2, 2);
        // Curved steel pick head
        px(ctx, 4, 2, '#94a3b8', 8, 2);
        px(ctx, 10, 4, '#94a3b8', 3, 4);
        px(ctx, 12, 7, '#cbd5e1', 2, 3);
        px(ctx, 3, 3, '#e2e8f0', 4, 2);
        px(ctx, 6, 2, '#f8fafc', 4, 1);
        break;
      }
      case 'npc_slayer_master':
      case 'biome_skull': {
        // Crimson-eyed pixel skull emblem
        px(ctx, 4, 2, '#e2e8f0', 8, 7);
        px(ctx, 3, 4, '#cbd5e1', 10, 5);
        px(ctx, 5, 9, '#cbd5e1', 6, 4);
        px(ctx, 5, 3, '#f8fafc', 6, 2);
        // Glowing crimson eyes for Slayer Master / dark sockets for bone skull
        const eyeCol = key === 'npc_slayer_master' ? '#ef4444' : '#1e1b18';
        px(ctx, 5, 5, eyeCol, 2, 2);
        px(ctx, 9, 5, eyeCol, 2, 2);
        px(ctx, 7, 8, '#334155', 2, 1);
        px(ctx, 6, 11, '#475569', 1, 2);
        px(ctx, 9, 11, '#475569', 1, 2);
        break;
      }
      case 'npc_apothecary':
      case 'node_cauldron': {
        // Bubbling emerald alchemy flask/cauldron
        px(ctx, 6, 2, '#a16207', 4, 2);
        px(ctx, 5, 4, '#cbd5e1', 6, 2);
        px(ctx, 3, 6, '#15803d', 10, 7);
        px(ctx, 4, 7, '#22c55e', 8, 5);
        px(ctx, 5, 8, '#86efac', 3, 2);
        px(ctx, 10, 3, '#bbf7d0', 2, 2);
        px(ctx, 4, 12, '#14532d', 8, 2);
        break;
      }
      case 'npc_explorer': {
        // Brass Wayfarer Compass with crimson North needle
        px(ctx, 4, 2, '#b45309', 8, 12);
        px(ctx, 2, 4, '#b45309', 12, 8);
        px(ctx, 4, 3, '#f59e0b', 8, 10);
        px(ctx, 3, 4, '#f59e0b', 10, 8);
        px(ctx, 5, 4, '#fef3c7', 6, 8);
        px(ctx, 4, 5, '#fef3c7', 8, 6);
        // Compass needle (red north, slate south)
        px(ctx, 7, 4, '#dc2626', 2, 4);
        px(ctx, 7, 8, '#334155', 2, 4);
        px(ctx, 7, 7, '#d97706', 2, 2);
        break;
      }
      case 'npc_exchange_clerk': {
        // Golden Merchant Balance Scales
        px(ctx, 7, 2, '#fde047', 2, 11);
        px(ctx, 4, 12, '#d97706', 8, 2);
        px(ctx, 3, 4, '#facc15', 10, 2);
        // Left & right hanging pans
        px(ctx, 3, 6, '#e2e8f0', 1, 3);
        px(ctx, 12, 6, '#e2e8f0', 1, 3);
        px(ctx, 1, 9, '#f59e0b', 5, 2);
        px(ctx, 10, 9, '#f59e0b', 5, 2);
        px(ctx, 2, 9, '#fef08a', 3, 1);
        px(ctx, 11, 9, '#fef08a', 3, 1);
        break;
      }
      case 'npc_job_instructor': {
        // Royal Heraldic Winged Crest & Sword Banner
        px(ctx, 3, 2, '#1d4ed8', 10, 9);
        px(ctx, 4, 11, '#1d4ed8', 8, 2);
        px(ctx, 6, 13, '#1e40af', 4, 2);
        px(ctx, 3, 2, '#facc15', 10, 1);
        // Vertical gleaming blade across crest
        px(ctx, 7, 3, '#f8fafc', 2, 7);
        px(ctx, 5, 9, '#facc15', 6, 2);
        px(ctx, 7, 11, '#b45309', 2, 2);
        break;
      }
      case 'npc_stylist': {
        // Royal Plum Ribbon & Golden Mirror Sparkle
        px(ctx, 4, 2, '#d97706', 8, 9);
        px(ctx, 5, 3, '#c084fc', 6, 7);
        px(ctx, 6, 4, '#f3e8ff', 3, 4);
        px(ctx, 7, 11, '#b45309', 2, 4);
        px(ctx, 5, 13, '#f59e0b', 6, 1);
        // Sparkle star top-right
        px(ctx, 12, 2, '#fef08a', 2, 2);
        break;
      }
      case 'npc_pet_keeper': {
        // Golden & Emerald Companion Paw Crest
        px(ctx, 2, 5, '#22c55e', 3, 3);
        px(ctx, 5, 2, '#4ade80', 3, 3);
        px(ctx, 9, 2, '#4ade80', 3, 3);
        px(ctx, 11, 5, '#22c55e', 3, 3);
        px(ctx, 4, 7, '#f59e0b', 8, 6);
        px(ctx, 5, 6, '#facc15', 6, 6);
        px(ctx, 6, 8, '#fef08a', 4, 3);
        break;
      }
      case 'npc_librarian': {
        // Illuminated Royal Sapphire & Gold Open Bestiary Tome
        px(ctx, 1, 4, '#1e3a8a', 14, 10);
        px(ctx, 2, 3, '#3b82f6', 6, 9);
        px(ctx, 8, 3, '#3b82f6', 6, 9);
        px(ctx, 3, 4, '#fef9c3', 4, 7);
        px(ctx, 9, 4, '#fef9c3', 4, 7);
        px(ctx, 7, 3, '#f59e0b', 2, 10);
        // Tiny crimson & indigo ink lines on pages
        px(ctx, 4, 5, '#dc2626', 2, 1);
        px(ctx, 4, 7, '#64748b', 3, 1);
        px(ctx, 9, 5, '#2563eb', 3, 1);
        px(ctx, 9, 7, '#64748b', 3, 1);
        px(ctx, 10, 9, '#f59e0b', 2, 1);
        break;
      }
      case 'node_fish': {
        // Crisp 16-bit leaping silver-blue fish
        px(ctx, 4, 5, '#38bdf8', 7, 6);
        px(ctx, 5, 4, '#7dd3fc', 5, 2);
        px(ctx, 3, 6, '#0ea5e9', 9, 4);
        px(ctx, 5, 6, '#e0f2fe', 4, 2);
        // Tail fin
        px(ctx, 11, 5, '#0284c7', 3, 2);
        px(ctx, 11, 9, '#0284c7', 3, 2);
        px(ctx, 11, 7, '#38bdf8', 2, 2);
        // Eye
        px(ctx, 5, 7, '#0f172a', 1, 1);
        break;
      }
      case 'node_fire': {
        // Flickering warm pixel flame
        px(ctx, 6, 1, '#f97316', 3, 4);
        px(ctx, 4, 4, '#ea580c', 8, 7);
        px(ctx, 3, 7, '#dc2626', 10, 5);
        px(ctx, 5, 5, '#fb923c', 6, 6);
        px(ctx, 6, 7, '#fde047', 4, 5);
        px(ctx, 7, 9, '#fef9c3', 2, 3);
        px(ctx, 4, 12, '#78350f', 8, 2);
        break;
      }
      case 'npc_cook': {
        // Pleated white chef's toque with crimson neckerchief accent
        px(ctx, 4, 2, '#f8fafc', 8, 2);
        px(ctx, 3, 4, '#f1f5f9', 10, 4);
        px(ctx, 5, 2, '#ffffff', 5, 2);
        px(ctx, 6, 4, '#cbd5e1', 1, 3);
        px(ctx, 9, 4, '#cbd5e1', 1, 3);
        px(ctx, 4, 8, '#e2e8f0', 8, 3);
        px(ctx, 4, 10, '#dc2626', 8, 2);
        px(ctx, 6, 10, '#fca5a5', 4, 1);
        // Tiny warm hearth spark beside toque
        px(ctx, 12, 11, '#f97316', 2, 2);
        px(ctx, 12, 11, '#fde047', 1, 1);
        break;
      }
      case 'npc_woodsman':
      case 'node_axe': {
        // Woodcutting timber hatchet
        px(ctx, 3, 11, '#78350f', 2, 3);
        px(ctx, 5, 9, '#92400e', 2, 3);
        px(ctx, 7, 7, '#a16207', 2, 3);
        px(ctx, 9, 5, '#b45309', 2, 2);
        px(ctx, 8, 2, '#94a3b8', 5, 5);
        px(ctx, 11, 2, '#f8fafc', 3, 5);
        px(ctx, 10, 6, '#cbd5e1', 3, 2);
        break;
      }
      case 'node_herb': {
        // Sunleaf emerald herb sprig
        px(ctx, 7, 6, '#15803d', 2, 8);
        px(ctx, 3, 4, '#22c55e', 5, 4);
        px(ctx, 4, 5, '#86efac', 2, 2);
        px(ctx, 8, 3, '#22c55e', 5, 4);
        px(ctx, 9, 4, '#86efac', 2, 2);
        px(ctx, 4, 9, '#16a34a', 3, 3);
        px(ctx, 9, 8, '#16a34a', 3, 3);
        break;
      }
      case 'node_rune': {
        // Starfall violet rune crystal
        px(ctx, 7, 1, '#c084fc', 2, 2);
        px(ctx, 5, 3, '#a855f7', 6, 3);
        px(ctx, 4, 6, '#9333ea', 8, 5);
        px(ctx, 5, 11, '#7e22ce', 6, 2);
        px(ctx, 7, 13, '#581c87', 2, 2);
        px(ctx, 6, 4, '#f3e8ff', 2, 6);
        px(ctx, 8, 6, '#d8b4fe', 2, 4);
        break;
      }
      case 'node_fletch': {
        // Carved recurve bow stave + teal-fletched arrow
        px(ctx, 4, 2, '#92400e', 2, 3);
        px(ctx, 3, 5, '#b45309', 2, 6);
        px(ctx, 4, 11, '#92400e', 2, 3);
        px(ctx, 6, 3, '#cbd5e1', 1, 10); // bowstring
        // Diagonal arrow shaft with bright teal fletching & steel tip
        px(ctx, 4, 9, '#d97706', 8, 2);
        px(ctx, 11, 8, '#e2e8f0', 3, 3);
        px(ctx, 13, 9, '#ffffff', 1, 1);
        px(ctx, 2, 8, '#2dd4bf', 3, 1);
        px(ctx, 2, 11, '#14b8a6', 3, 1);
        break;
      }
      case 'node_craft': {
        // Gold jeweler's ring crowned with a gleaming faceted sapphire/ruby gemstone
        px(ctx, 5, 6, '#d97706', 6, 2);
        px(ctx, 3, 8, '#f59e0b', 2, 4);
        px(ctx, 11, 8, '#f59e0b', 2, 4);
        px(ctx, 5, 12, '#b45309', 6, 2);
        px(ctx, 4, 7, '#fde047', 2, 1);
        // Faceted gemstone crown
        px(ctx, 6, 2, '#38bdf8', 4, 4);
        px(ctx, 5, 3, '#0284c7', 6, 2);
        px(ctx, 7, 2, '#e0f2fe', 2, 2);
        break;
      }
      case 'node_wayfare': {
        // Emerald fluttering trail pennant & winged boot emblem
        px(ctx, 3, 2, '#92400e', 2, 12);
        px(ctx, 2, 13, '#64748b', 4, 2);
        px(ctx, 5, 3, '#10b981', 8, 5);
        px(ctx, 6, 4, '#6ee7b7', 5, 2);
        px(ctx, 12, 4, '#059669', 2, 3);
        px(ctx, 7, 5, '#fef08a', 2, 1);
        break;
      }
      case 'node_farm': {
        // Golden wheat stalks sprouting from rich tilled loam
        px(ctx, 2, 11, '#5c3317', 12, 4);
        px(ctx, 3, 12, '#3b1f0e', 10, 2);
        px(ctx, 4, 6, '#22c55e', 2, 6);
        px(ctx, 7, 4, '#16a34a', 2, 8);
        px(ctx, 10, 6, '#22c55e', 2, 6);
        px(ctx, 3, 4, '#facc15', 3, 3);
        px(ctx, 6, 2, '#fde047', 4, 4);
        px(ctx, 10, 4, '#facc15', 3, 3);
        break;
      }
      case 'node_ranch': {
        // Cozy timber fence & fluffy pasture lamb / golden egg basket
        px(ctx, 2, 11, '#7c4722', 12, 2);
        px(ctx, 2, 9, '#5c3317', 2, 6);
        px(ctx, 12, 9, '#5c3317', 2, 6);
        px(ctx, 4, 5, '#f8fafc', 7, 6);
        px(ctx, 5, 4, '#ffffff', 5, 2);
        px(ctx, 3, 6, '#334155', 2, 3);
        px(ctx, 10, 7, '#fb923c', 3, 3);
        break;
      }
      case 'door_enter': {
        // Warm arched oak doorway with glowing brass handle
        px(ctx, 4, 2, '#59341b', 8, 12);
        px(ctx, 3, 4, '#59341b', 10, 10);
        px(ctx, 5, 3, '#9a5b25', 6, 10);
        px(ctx, 4, 5, '#b46b2c', 8, 8);
        px(ctx, 7, 4, '#6e3f19', 1, 9);
        px(ctx, 10, 8, '#fde047', 2, 2);
        px(ctx, 2, 13, '#94a3b8', 12, 2);
        break;
      }
      case 'skip': {
        // Warm medieval golden double-chevron skip arrow (replaces modern blue ⏭!)
        px(ctx, 2, 3, '#f59e0b', 2, 10);
        px(ctx, 4, 4, '#facc15', 2, 8);
        px(ctx, 6, 6, '#fef08a', 2, 4);
        px(ctx, 8, 3, '#f59e0b', 2, 10);
        px(ctx, 10, 4, '#facc15', 2, 8);
        px(ctx, 12, 6, '#fef08a', 2, 4);
        break;
      }
      case 'sail': {
        // 16-bit wooden sailboat with billowing cream sail
        px(ctx, 7, 2, '#92400e', 2, 9);
        px(ctx, 9, 3, '#fef3c7', 3, 2);
        px(ctx, 9, 5, '#fde68a', 4, 4);
        px(ctx, 4, 5, '#f8fafc', 3, 4);
        px(ctx, 2, 10, '#92400e', 12, 3);
        px(ctx, 4, 12, '#78350f', 8, 2);
        px(ctx, 2, 14, '#38bdf8', 12, 1);
        break;
      }
      case 'chat': {
        // Warm parchment speech scroll/bubble
        px(ctx, 2, 3, '#fef3c7', 12, 8);
        px(ctx, 3, 2, '#fde68a', 10, 1);
        px(ctx, 3, 11, '#d9c298', 10, 1);
        px(ctx, 4, 12, '#fef3c7', 3, 2);
        px(ctx, 4, 5, '#78350f', 8, 1);
        px(ctx, 4, 8, '#92400e', 6, 1);
        break;
      }
      case 'pin': {
        // Brass map tack pin
        px(ctx, 5, 2, '#ef4444', 6, 5);
        px(ctx, 6, 3, '#fca5a5', 2, 2);
        px(ctx, 4, 7, '#f59e0b', 8, 2);
        px(ctx, 7, 9, '#cbd5e1', 2, 5);
        break;
      }
      case 'lock': {
        // Iron & gold closed padlock
        px(ctx, 5, 2, '#cbd5e1', 6, 2);
        px(ctx, 5, 4, '#94a3b8', 2, 3);
        px(ctx, 9, 4, '#94a3b8', 2, 3);
        px(ctx, 3, 7, '#d97706', 10, 7);
        px(ctx, 4, 8, '#facc15', 8, 5);
        px(ctx, 7, 9, '#451a03', 2, 3);
        break;
      }
      case 'unlock': {
        // Iron & gold open padlock
        px(ctx, 7, 2, '#cbd5e1', 6, 2);
        px(ctx, 11, 4, '#94a3b8', 2, 3);
        px(ctx, 7, 4, '#94a3b8', 2, 2);
        px(ctx, 3, 7, '#16a34a', 10, 7);
        px(ctx, 4, 8, '#4ade80', 8, 5);
        px(ctx, 7, 9, '#14532d', 2, 3);
        break;
      }
      case 'crown': {
        // Royal gold crown with ruby jewel
        px(ctx, 2, 5, '#facc15', 2, 7);
        px(ctx, 7, 3, '#fde047', 2, 9);
        px(ctx, 12, 5, '#facc15', 2, 7);
        px(ctx, 2, 8, '#f59e0b', 12, 4);
        px(ctx, 3, 9, '#fef08a', 10, 2);
        px(ctx, 7, 9, '#ef4444', 2, 2);
        px(ctx, 2, 12, '#b45309', 12, 2);
        break;
      }
      case 'sword_cross': {
        // Crossed steel blades
        for (let i = 0; i < 9; i++) {
          px(ctx, 3 + i, 3 + i, '#e2e8f0', 2, 2);
          px(ctx, 11 - i, 3 + i, '#cbd5e1', 2, 2);
        }
        px(ctx, 2, 11, '#f59e0b', 3, 2);
        px(ctx, 11, 11, '#f59e0b', 3, 2);
        px(ctx, 2, 13, '#78350f', 2, 2);
        px(ctx, 12, 13, '#78350f', 2, 2);
        break;
      }
      case 'shield': {
        // Knight's steel & gold aegis shield
        px(ctx, 3, 2, '#f59e0b', 10, 7);
        px(ctx, 4, 9, '#f59e0b', 8, 3);
        px(ctx, 6, 12, '#d97706', 4, 2);
        px(ctx, 4, 3, '#3b82f6', 8, 6);
        px(ctx, 5, 9, '#2563eb', 6, 2);
        px(ctx, 7, 4, '#fef08a', 2, 6);
        px(ctx, 5, 6, '#fef08a', 6, 2);
        break;
      }
      case 'target': {
        // Crimson aggro bullseye reticle
        px(ctx, 4, 2, '#ef4444', 8, 12);
        px(ctx, 2, 4, '#ef4444', 12, 8);
        px(ctx, 4, 4, '#fef2f2', 8, 8);
        px(ctx, 6, 6, '#dc2626', 4, 4);
        px(ctx, 7, 7, '#fef08a', 2, 2);
        break;
      }
      case 'trophy': {
        // Golden hiscores chalice
        px(ctx, 4, 2, '#facc15', 8, 6);
        px(ctx, 2, 3, '#d97706', 2, 4);
        px(ctx, 12, 3, '#d97706', 2, 4);
        px(ctx, 5, 3, '#fef08a', 3, 4);
        px(ctx, 7, 8, '#eab308', 2, 4);
        px(ctx, 4, 12, '#b45309', 8, 2);
        break;
      }
      case 'medal_gold':
      case 'medal_silver':
      case 'medal_bronze': {
        const rim = key === 'medal_gold' ? '#facc15' : key === 'medal_silver' ? '#e2e8f0' : '#ea580c';
        const core = key === 'medal_gold' ? '#fef08a' : key === 'medal_silver' ? '#f8fafc' : '#fdba74';
        px(ctx, 5, 1, '#dc2626', 6, 5);
        px(ctx, 7, 1, '#facc15', 2, 5);
        px(ctx, 4, 6, rim, 8, 8);
        px(ctx, 3, 7, rim, 10, 6);
        px(ctx, 5, 7, core, 6, 6);
        break;
      }
      case 'warning': {
        // Amber pixel caution triangle
        px(ctx, 7, 2, '#facc15', 2, 2);
        px(ctx, 6, 4, '#facc15', 4, 2);
        px(ctx, 4, 6, '#f59e0b', 8, 3);
        px(ctx, 2, 9, '#f59e0b', 12, 4);
        px(ctx, 7, 5, '#1c1917', 2, 4);
        px(ctx, 7, 10, '#1c1917', 2, 2);
        break;
      }
      case 'sparkle': {
        // Arcane golden-violet sparkle
        px(ctx, 7, 1, '#fef08a', 2, 14);
        px(ctx, 1, 7, '#fef08a', 14, 2);
        px(ctx, 6, 6, '#ffffff', 4, 4);
        px(ctx, 3, 3, '#c084fc', 2, 2);
        px(ctx, 11, 11, '#c084fc', 2, 2);
        break;
      }
      case 'scroll': {
        // Wax-sealed parchment scroll
        px(ctx, 3, 2, '#d4b483', 10, 2);
        px(ctx, 4, 4, '#fef3c7', 8, 8);
        px(ctx, 3, 12, '#d4b483', 10, 2);
        px(ctx, 5, 6, '#92400e', 6, 1);
        px(ctx, 5, 8, '#92400e', 5, 1);
        px(ctx, 9, 9, '#dc2626', 3, 3);
        break;
      }
      case 'coin': {
        // Gleaming gold coin
        px(ctx, 4, 2, '#d97706', 8, 12);
        px(ctx, 2, 4, '#d97706', 12, 8);
        px(ctx, 4, 3, '#facc15', 8, 10);
        px(ctx, 3, 4, '#facc15', 10, 8);
        px(ctx, 5, 4, '#fef08a', 3, 5);
        px(ctx, 7, 5, '#b45309', 2, 6);
        break;
      }
      case 'hourglass': {
        // Brass sand hourglass
        px(ctx, 3, 2, '#b45309', 10, 2);
        px(ctx, 3, 12, '#b45309', 10, 2);
        px(ctx, 4, 4, '#cbd5e1', 8, 3);
        px(ctx, 6, 7, '#fde047', 4, 2);
        px(ctx, 4, 9, '#cbd5e1', 8, 3);
        px(ctx, 5, 10, '#f59e0b', 6, 2);
        break;
      }
      case 'signpost': {
        // Mini wooden trail signpost
        px(ctx, 7, 2, '#78350f', 2, 12);
        px(ctx, 2, 4, '#b45309', 11, 4);
        px(ctx, 13, 5, '#b45309', 1, 2);
        px(ctx, 3, 5, '#fde68a', 8, 1);
        break;
      }
      case 'gear': {
        // Brass cogwheel
        px(ctx, 6, 1, '#cbd5e1', 4, 14);
        px(ctx, 1, 6, '#cbd5e1', 14, 4);
        px(ctx, 3, 3, '#94a3b8', 10, 10);
        px(ctx, 5, 5, '#e2e8f0', 6, 6);
        px(ctx, 6, 6, '#1e293b', 4, 4);
        break;
      }
      case 'crate': {
        // Wooden storage crate
        px(ctx, 2, 3, '#78350f', 12, 10);
        px(ctx, 3, 4, '#b45309', 10, 8);
        px(ctx, 3, 7, '#92400e', 10, 2);
        px(ctx, 7, 4, '#d97706', 2, 8);
        px(ctx, 6, 6, '#fde047', 4, 2);
        break;
      }
      case 'horse': {
        // Chestnut pixel mount crest
        px(ctx, 5, 3, '#78350f', 6, 5);
        px(ctx, 3, 5, '#92400e', 4, 4);
        px(ctx, 6, 8, '#b45309', 6, 6);
        px(ctx, 9, 2, '#451a03', 3, 5);
        px(ctx, 5, 5, '#fef3c7', 1, 1);
        px(ctx, 5, 7, '#facc15', 3, 1);
        break;
      }
      case 'flag': {
        // Heraldic crimson pennant
        px(ctx, 3, 2, '#cbd5e1', 2, 12);
        px(ctx, 5, 2, '#dc2626', 8, 6);
        px(ctx, 6, 3, '#f87171', 5, 2);
        px(ctx, 7, 4, '#fde047', 2, 2);
        break;
      }
      case 'heart': {
        // Ruby pixel heart
        px(ctx, 3, 4, '#ef4444', 4, 4);
        px(ctx, 9, 4, '#ef4444', 4, 4);
        px(ctx, 2, 5, '#dc2626', 12, 4);
        px(ctx, 4, 9, '#dc2626', 8, 2);
        px(ctx, 6, 11, '#b91c1c', 4, 2);
        px(ctx, 4, 5, '#fca5a5', 2, 2);
        break;
      }
      case 'sun': {
        px(ctx, 5, 5, '#facc15', 6, 6);
        px(ctx, 6, 6, '#fef9c3', 4, 4);
        px(ctx, 7, 1, '#f59e0b', 2, 3);
        px(ctx, 7, 12, '#f59e0b', 2, 3);
        px(ctx, 1, 7, '#f59e0b', 3, 2);
        px(ctx, 12, 7, '#f59e0b', 3, 2);
        break;
      }
      case 'moon': {
        px(ctx, 5, 2, '#93c5fd', 6, 12);
        px(ctx, 3, 4, '#60a5fa', 6, 8);
        px(ctx, 7, 4, '#1e293b', 5, 8);
        px(ctx, 5, 4, '#e0f2fe', 2, 5);
        break;
      }
      case 'biome_ice': {
        px(ctx, 7, 2, '#bae6fd', 2, 12);
        px(ctx, 2, 7, '#bae6fd', 12, 2);
        px(ctx, 4, 4, '#7dd3fc', 8, 8);
        px(ctx, 6, 6, '#ffffff', 4, 4);
        break;
      }
      case 'biome_volcano': {
        px(ctx, 5, 6, '#44403c', 6, 8);
        px(ctx, 3, 9, '#292524', 10, 5);
        px(ctx, 6, 2, '#ef4444', 4, 5);
        px(ctx, 7, 3, '#fde047', 2, 3);
        break;
      }
      case 'biome_desert': {
        px(ctx, 2, 9, '#d97706', 12, 5);
        px(ctx, 4, 7, '#f59e0b', 8, 4);
        px(ctx, 6, 5, '#fbbf24', 4, 3);
        px(ctx, 10, 2, '#fef08a', 3, 3);
        break;
      }
      case 'biome_anchor': {
        px(ctx, 7, 2, '#94a3b8', 2, 10);
        px(ctx, 4, 4, '#cbd5e1', 8, 2);
        px(ctx, 3, 10, '#94a3b8', 10, 3);
        px(ctx, 2, 8, '#cbd5e1', 2, 3);
        px(ctx, 12, 8, '#cbd5e1', 2, 3);
        break;
      }
      case 'arrow_up': {
        // Bold golden 16-bit pixel arrow pointing UP toward the HUD Menu toggle
        px(ctx, 7, 1, '#fef9c3', 2, 2);
        px(ctx, 6, 3, '#fde047', 4, 2);
        px(ctx, 4, 5, '#fde047', 8, 2);
        px(ctx, 2, 7, '#f59e0b', 12, 2);
        px(ctx, 3, 7, '#fde047', 8, 1);
        px(ctx, 4, 5, '#fef9c3', 3, 2);
        px(ctx, 6, 3, '#fef9c3', 2, 2);
        px(ctx, 6, 9, '#f59e0b', 4, 6);
        px(ctx, 6, 9, '#fde047', 2, 5);
        px(ctx, 9, 9, '#d97706', 1, 6);
        break;
      }
      case 'arrow_down': {
        // Bold golden 16-bit pixel arrow pointing DOWN directly at a Menu Dock icon
        px(ctx, 6, 1, '#f59e0b', 4, 6);
        px(ctx, 6, 1, '#fde047', 2, 6);
        px(ctx, 6, 1, '#fef9c3', 2, 2);
        px(ctx, 9, 1, '#d97706', 1, 6);
        px(ctx, 2, 7, '#fde047', 12, 2);
        px(ctx, 2, 7, '#fef9c3', 5, 1);
        px(ctx, 10, 7, '#d97706', 4, 2);
        px(ctx, 4, 9, '#fde047', 8, 2);
        px(ctx, 9, 9, '#d97706', 3, 2);
        px(ctx, 6, 11, '#f59e0b', 4, 2);
        px(ctx, 6, 11, '#fde047', 2, 2);
        px(ctx, 7, 13, '#d97706', 2, 2);
        break;
      }
      case 'arrow_left': {
        // Beveled 16-bit antique gold left chevron matching arrow_up / arrow_down
        px(ctx, 3, 7, '#fef9c3', 2, 2);
        px(ctx, 5, 5, '#fde047', 2, 6);
        px(ctx, 7, 3, '#fde047', 2, 10);
        px(ctx, 9, 2, '#f59e0b', 3, 12);
        // Specular top edge & warm bronze lower bevel
        px(ctx, 5, 5, '#fef9c3', 2, 2);
        px(ctx, 7, 3, '#fef9c3', 2, 2);
        px(ctx, 9, 2, '#fde047', 3, 2);
        px(ctx, 7, 11, '#d97706', 2, 2);
        px(ctx, 9, 11, '#b45309', 3, 3);
        px(ctx, 11, 4, '#b45309', 1, 8);
        break;
      }
      case 'arrow_right': {
        // Beveled 16-bit antique gold right chevron matching arrow_up / arrow_down
        px(ctx, 11, 7, '#fef9c3', 2, 2);
        px(ctx, 9, 5, '#fde047', 2, 6);
        px(ctx, 7, 3, '#fde047', 2, 10);
        px(ctx, 4, 2, '#f59e0b', 3, 12);
        // Specular top edge & warm bronze lower bevel
        px(ctx, 4, 2, '#fef9c3', 3, 2);
        px(ctx, 7, 3, '#fef9c3', 2, 2);
        px(ctx, 9, 5, '#fef9c3', 2, 2);
        px(ctx, 4, 11, '#b45309', 3, 3);
        px(ctx, 7, 11, '#d97706', 2, 2);
        px(ctx, 4, 4, '#d97706', 1, 8);
        break;
      }
      case 'play_crest': {
        // Forged steel-and-ivory RPG adventure play chevron (pops sharply on golden buttons)
        px(ctx, 3, 2, '#94a3b8', 2, 12);
        px(ctx, 5, 3, '#cbd5e1', 2, 10);
        px(ctx, 7, 4, '#cbd5e1', 2, 8);
        px(ctx, 9, 5, '#94a3b8', 2, 6);
        px(ctx, 11, 6, '#94a3b8', 2, 4);
        px(ctx, 13, 7, '#e2e8f0', 1, 2);
        // Gleaming upper-left forged steel highlight
        px(ctx, 3, 2, '#f8fafc', 2, 3);
        px(ctx, 5, 3, '#f8fafc', 2, 2);
        px(ctx, 7, 4, '#f1f5f9', 2, 2);
        px(ctx, 9, 5, '#e2e8f0', 2, 2);
        px(ctx, 11, 6, '#e2e8f0', 2, 1);
        // Deep iron lower bevel & gold hilt pin
        px(ctx, 3, 12, '#475569', 2, 2);
        px(ctx, 5, 11, '#475569', 2, 2);
        px(ctx, 7, 10, '#475569', 2, 2);
        px(ctx, 9, 9, '#334155', 2, 2);
        px(ctx, 11, 9, '#334155', 2, 1);
        px(ctx, 4, 7, '#fde047', 2, 2);
        break;
      }
      case 'delete_cross': {
        // Forged crimson-and-ivory medieval RPG dismiss X emblem
        for (let i = 0; i <= 8; i++) {
          // Main diagonal (\)
          px(ctx, 3 + i, 3 + i, '#ef4444', 2, 2);
          // Cross diagonal (/)
          px(ctx, 11 - i, 3 + i, '#ef4444', 2, 2);
        }
        // Bright ivory-rose upper bevel for crisp readability
        for (let i = 0; i <= 7; i++) {
          px(ctx, 3 + i, 3 + i, '#fecaca', 1, 1);
          px(ctx, 11 - i, 3 + i, '#fecaca', 1, 1);
        }
        // Core gleam & deep ruby shadow tips
        px(ctx, 7, 7, '#fef2f2', 2, 2);
        px(ctx, 11, 12, '#b91c1c', 2, 1);
        px(ctx, 3, 12, '#b91c1c', 2, 1);
        break;
      }
      case 'music_note': {
        // 16-bit golden beamed eighth-note matching Lutik's brass & gold HUD palette
        // Angled top beam
        px(ctx, 6, 3, '#fde047', 4, 2);
        px(ctx, 10, 2, '#fef08a', 4, 2);
        px(ctx, 6, 5, '#d97706', 4, 1);
        px(ctx, 10, 4, '#d97706', 4, 1);
        // Twin stems
        px(ctx, 6, 5, '#f59e0b', 2, 6);
        px(ctx, 12, 4, '#f59e0b', 2, 6);
        px(ctx, 6, 5, '#fef9c3', 1, 5);
        px(ctx, 12, 4, '#fef9c3', 1, 5);
        // Left & right rounded noteheads
        px(ctx, 3, 10, '#f59e0b', 5, 4);
        px(ctx, 4, 10, '#fde047', 3, 2);
        px(ctx, 4, 11, '#fef9c3', 1, 1);
        px(ctx, 9, 9, '#f59e0b', 5, 4);
        px(ctx, 10, 9, '#fde047', 3, 2);
        px(ctx, 10, 10, '#fef9c3', 1, 1);
        break;
      }
      case 'plus_crest': {
        // Forged steel-and-ivory RPG plus crest for Create Hero
        px(ctx, 6, 2, '#cbd5e1', 4, 12);
        px(ctx, 2, 6, '#cbd5e1', 12, 4);
        px(ctx, 6, 2, '#f8fafc', 3, 4);
        px(ctx, 2, 6, '#f8fafc', 5, 2);
        px(ctx, 9, 6, '#e2e8f0', 5, 2);
        px(ctx, 6, 12, '#475569', 4, 2);
        px(ctx, 2, 9, '#475569', 12, 1);
        px(ctx, 7, 7, '#fde047', 2, 2);
        break;
      }
      case 'flame': {
        px(ctx, 7, 1, '#fef08a', 2, 3);
        px(ctx, 5, 4, '#f97316', 6, 4);
        px(ctx, 4, 7, '#ea580c', 8, 5);
        px(ctx, 5, 12, '#c2410c', 6, 2);
        px(ctx, 6, 6, '#facc15', 4, 5);
        px(ctx, 7, 8, '#fef9c3', 2, 3);
        break;
      }
      case 'leaf': {
        px(ctx, 9, 2, '#4ade80', 4, 3);
        px(ctx, 6, 4, '#22c55e', 6, 4);
        px(ctx, 4, 7, '#16a34a', 6, 4);
        px(ctx, 3, 11, '#15803d', 3, 2);
        px(ctx, 2, 13, '#854d0e', 2, 2);
        px(ctx, 6, 7, '#86efac', 4, 1);
        px(ctx, 8, 5, '#bbf7d0', 3, 1);
        break;
      }
      case 'clover': {
        px(ctx, 6, 2, '#22c55e', 4, 4);
        px(ctx, 2, 6, '#22c55e', 4, 4);
        px(ctx, 10, 6, '#22c55e', 4, 4);
        px(ctx, 6, 9, '#16a34a', 4, 3);
        px(ctx, 6, 6, '#4ade80', 4, 4);
        px(ctx, 7, 3, '#86efac', 2, 2);
        px(ctx, 3, 7, '#86efac', 2, 2);
        px(ctx, 11, 7, '#86efac', 2, 2);
        px(ctx, 7, 12, '#15803d', 2, 3);
        break;
      }
      case 'compass': {
        px(ctx, 4, 2, '#d97706', 8, 12);
        px(ctx, 2, 4, '#d97706', 12, 8);
        px(ctx, 4, 4, '#1e293b', 8, 8);
        px(ctx, 5, 3, '#334155', 6, 10);
        px(ctx, 7, 4, '#ef4444', 2, 4);
        px(ctx, 7, 8, '#e2e8f0', 2, 4);
        px(ctx, 7, 7, '#fde047', 2, 2);
        break;
      }
      case 'hammer': {
        px(ctx, 3, 2, '#94a3b8', 9, 4);
        px(ctx, 4, 2, '#e2e8f0', 7, 2);
        px(ctx, 11, 3, '#64748b', 2, 2);
        px(ctx, 6, 6, '#b45309', 3, 8);
        px(ctx, 7, 6, '#d97706', 1, 8);
        break;
      }
      case 'bell': {
        px(ctx, 7, 1, '#f59e0b', 2, 2);
        px(ctx, 5, 3, '#facc15', 6, 3);
        px(ctx, 4, 6, '#eab308', 8, 4);
        px(ctx, 3, 10, '#ca8a04', 10, 2);
        px(ctx, 5, 4, '#fef08a', 2, 5);
        px(ctx, 7, 12, '#d97706', 2, 2);
        break;
      }
      case 'paw': {
        px(ctx, 3, 4, '#e6b87a', 3, 3);
        px(ctx, 7, 2, '#e6b87a', 3, 3);
        px(ctx, 11, 4, '#e6b87a', 3, 3);
        px(ctx, 4, 8, '#d49a55', 8, 5);
        px(ctx, 5, 9, '#f3d2a2', 6, 3);
        break;
      }
      case 'npc_quest_board': {
        // Miniature timber noticeboard with pinned cream parchments & red wax seal
        px(ctx, 3, 11, '#6b4226', 2, 4);
        px(ctx, 11, 11, '#6b4226', 2, 4);
        px(ctx, 1, 2, '#7c4a21', 14, 2);
        px(ctx, 2, 1, '#a1622e', 12, 1);
        px(ctx, 2, 4, '#5c361a', 12, 8);
        px(ctx, 3, 5, '#925e32', 10, 6);
        // Pinned parchments
        px(ctx, 4, 5, '#fef3c7', 4, 5);
        px(ctx, 5, 6, '#92400e', 2, 1);
        px(ctx, 5, 8, '#b45309', 2, 1);
        px(ctx, 9, 6, '#fde68a', 3, 4);
        px(ctx, 10, 7, '#dc2626', 1, 1);
        // Tiny gold pin
        px(ctx, 6, 5, '#facc15', 1, 1);
        break;
      }
      case 'mod_badge': {
        // Iconic 24k Royal Gold 3-Point Moderator Crown with glowing crimson ruby centerpiece
        px(ctx, 2, 4, '#fef08a', 2, 6);
        px(ctx, 7, 3, '#fef9c3', 2, 7);
        px(ctx, 12, 4, '#facc15', 2, 6);
        px(ctx, 4, 6, '#eab308', 3, 4);
        px(ctx, 9, 6, '#ca8a04', 3, 4);
        px(ctx, 5, 7, '#facc15', 2, 3);
        px(ctx, 9, 7, '#eab308', 2, 3);
        px(ctx, 2, 10, '#fef08a', 12, 1);
        px(ctx, 2, 11, '#eab308', 12, 1);
        px(ctx, 3, 12, '#a16207', 10, 1);
        px(ctx, 13, 5, '#b45309', 1, 6);
        // Crimson ruby centerpiece & royal side gems
        px(ctx, 7, 8, '#dc2626', 2, 2);
        px(ctx, 7, 8, '#fca5a5', 1, 1);
        px(ctx, 4, 10, '#ef4444', 1, 1);
        px(ctx, 11, 10, '#ef4444', 1, 1);
        break;
      }
    }
    }),
    '#16110d'
  );
}

export function getPixelIconCanvas(key: PixelIconKey): HTMLCanvasElement {
  let c = canvasCache.get(key);
  if (!c) {
    c = drawIcon(key);
    canvasCache.set(key, c);
  }
  return c;
}

export function getPixelIconDataUrl(key: PixelIconKey): string {
  let url = dataUrlCache.get(key);
  if (!url) {
    url = getPixelIconCanvas(key).toDataURL();
    dataUrlCache.set(key, url);
  }
  return url;
}

export function pixelIconHtml(key: PixelIconKey, extraClass = ''): string {
  const cls = extraClass ? `px-icon ${extraClass}` : 'px-icon';
  return `<img src="${getPixelIconDataUrl(key)}" alt="" class="${cls}" draggable="false" />`;
}

export function getNpcRoleIconKey(role: NpcState['role']): PixelIconKey {
  switch (role) {
    case 'blacksmith':
      return 'npc_blacksmith';
    case 'pq_guide':
      return 'npc_pq_guide';
    case 'healer':
      return 'npc_healer';
    case 'merchant':
      return 'npc_merchant';
    case 'skilling_vendor':
      return 'npc_skilling_vendor';
    case 'cook':
      return 'npc_cook';
    case 'woodsman':
      return 'npc_woodsman';
    case 'banker':
      return 'npc_banker';
    case 'miner':
      return 'npc_miner';
    case 'slayer_master':
      return 'npc_slayer_master';
    case 'apothecary':
      return 'npc_apothecary';
    case 'explorer':
      return 'npc_explorer';
    case 'exchange_clerk':
      return 'npc_exchange_clerk';
    case 'job_instructor':
      return 'npc_job_instructor';
    case 'stylist':
      return 'npc_stylist';
    case 'pet_keeper':
      return 'npc_pet_keeper';
    case 'librarian':
      return 'npc_librarian';
    case 'quest_board':
      return 'npc_quest_board';
    default:
      return 'npc_explorer';
  }
}
