import { applyPixelOutline, fillPixelEllipse, makeCanvas, px } from './pixelArt';
import {
  DARK_SLATE_STONE,
  FORGED_STEEL,
  LANTERN_GLOW,
  MOSS_GREEN,
  OAK_WOOD,
  WARM_BRASS,
  WEATHERED_STONE,
  WORLD_INK,
  WROUGHT_IRON
} from './worldPalette';

const O = WORLD_INK.primary;

/**
 * Handcrafted 32px/tile pixel-art micro-lair entrances (56x48 native pixels = 1.75 x 1.5 tiles).
 * Replaces legacy vector ctx.lineTo/ctx.arc cave & hut polygons so every dungeon/lair entrance
 * matches Lutik's exact 16-bit pixel grid, top-left lighting, and shared worldPalette ramps.
 */
export function buildLairEntranceSprites(): Map<string, HTMLCanvasElement> {
  const sprites = new Map<string, HTMLCanvasElement>();

  // 1. Slime Crack — Craggy mossy granite boulder outcrop split by an emerald fissure
  sprites.set(
    'lair_slime_crack',
    applyPixelOutline(
      makeCanvas(56, 48, (ctx) => {
        // Broad stepped craggy granite mound planted flush on y=45
        px(ctx, 5, 34, WEATHERED_STONE.deep, 46, 11);
        px(ctx, 7, 25, WEATHERED_STONE.dark, 42, 18);
        px(ctx, 10, 17, WEATHERED_STONE.mid, 36, 17);
        px(ctx, 15, 11, WEATHERED_STONE.lit, 26, 10);
        px(ctx, 19, 9, WEATHERED_STONE.hi, 15, 4);
        // Sculpted left sunlit facets & right shaded rock planes
        px(ctx, 9, 25, WEATHERED_STONE.lit, 11, 8);
        px(ctx, 7, 34, WEATHERED_STONE.mid, 10, 7);
        px(ctx, 37, 24, WEATHERED_STONE.deep, 11, 18);
        px(ctx, 14, 21, WEATHERED_STONE.deep, 1, 12);
        px(ctx, 40, 22, WEATHERED_STONE.deep, 1, 10);
        // Lush overhanging highland moss cap
        px(ctx, 13, 12, MOSS_GREEN.dark, 30, 4);
        px(ctx, 16, 10, MOSS_GREEN.mid, 23, 4);
        px(ctx, 19, 10, MOSS_GREEN.lit, 14, 2);
        px(ctx, 14, 16, MOSS_GREEN.dark, 5, 3);
        px(ctx, 38, 16, MOSS_GREEN.dark, 5, 3);
        // Jagged dark cavern fissure mouth
        px(ctx, 21, 20, '#07140d', 14, 25);
        px(ctx, 23, 17, '#07140d', 10, 4);
        px(ctx, 19, 34, '#07140d', 18, 11);
        // Glowing emerald ooze pool & crystal shards flanking entrance
        px(ctx, 21, 41, '#16a34a', 14, 4);
        px(ctx, 23, 42, '#4ade80', 10, 2);
        px(ctx, 25, 42, '#bbf7d0', 5, 1);
        px(ctx, 16, 38, '#16a34a', 3, 6);
        px(ctx, 16, 38, '#86efac', 1, 3);
        px(ctx, 37, 39, '#16a34a', 3, 5);
        px(ctx, 38, 39, '#86efac', 1, 2);
      }),
      O
    )
  );

  // 2. Mill Cellar — 3/4 Slanted oak bulkhead cellar doors braced with forged iron & stone sill
  sprites.set(
    'lair_mill_cellar',
    applyPixelOutline(
      makeCanvas(56, 48, (ctx) => {
        // Weathered stone cellar retaining curb (3/4 top rim + shaded sides)
        px(ctx, 7, 22, WEATHERED_STONE.deep, 38, 23);
        px(ctx, 8, 20, WEATHERED_STONE.mid, 36, 23);
        px(ctx, 8, 20, WEATHERED_STONE.hi, 36, 2);
        px(ctx, 17, 20, WEATHERED_STONE.deep, 1, 22);
        px(ctx, 35, 20, WEATHERED_STONE.deep, 1, 22);
        // Slanted twin oak bulkhead doors (shared OAK_WOOD ramp)
        px(ctx, 11, 15, OAK_WOOD.dark, 30, 23);
        px(ctx, 12, 16, OAK_WOOD.lit, 13, 21);
        px(ctx, 12, 16, OAK_WOOD.hi, 13, 2);
        px(ctx, 27, 16, OAK_WOOD.mid, 13, 21);
        px(ctx, 27, 16, OAK_WOOD.lit, 13, 2);
        // Plank seams & glowing amber center crack
        px(ctx, 16, 17, OAK_WOOD.dark, 1, 19);
        px(ctx, 21, 17, OAK_WOOD.dark, 1, 19);
        px(ctx, 31, 17, OAK_WOOD.dark, 1, 19);
        px(ctx, 36, 17, OAK_WOOD.dark, 1, 19);
        px(ctx, 25, 16, '#1a110a', 2, 22);
        // Forged iron hinge straps & pull rings
        for (const hy of [22, 31]) {
          px(ctx, 11, hy, WROUGHT_IRON.deep, 30, 3);
          px(ctx, 12, hy, WROUGHT_IRON.lit, 12, 1);
          px(ctx, 27, hy, WROUGHT_IRON.mid, 12, 1);
        }
        px(ctx, 22, 27, WROUGHT_IRON.hi, 2, 2);
        px(ctx, 28, 27, WROUGHT_IRON.hi, 2, 2);
        // Descending carved stone threshold steps
        px(ctx, 11, 38, WEATHERED_STONE.lit, 30, 7);
        px(ctx, 12, 38, WEATHERED_STONE.hi, 28, 2);
        px(ctx, 13, 41, WEATHERED_STONE.dark, 26, 2);
        px(ctx, 15, 43, WEATHERED_STONE.deep, 22, 2);
        // Right corner wrought-iron lantern post
        px(ctx, 46, 14, WROUGHT_IRON.deep, 3, 30);
        px(ctx, 47, 15, WROUGHT_IRON.lit, 1, 28);
        px(ctx, 44, 15, WROUGHT_IRON.dark, 7, 2);
        px(ctx, 45, 17, LANTERN_GLOW.warm, 5, 6);
        px(ctx, 46, 18, LANTERN_GLOW.bright, 3, 4);
        px(ctx, 47, 19, LANTERN_GLOW.core, 1, 2);
      }),
      O
    )
  );

  // 3. Whisper Hollow — Ancient gnarled great-oak base with mossy crown & root doorway
  sprites.set(
    'lair_whisper_hollow',
    applyPixelOutline(
      makeCanvas(56, 48, (ctx) => {
        // Splayed gnarled oak buttress roots & broad ancient trunk
        px(ctx, 6, 37, OAK_WOOD.deep, 44, 8);
        px(ctx, 9, 28, OAK_WOOD.dark, 38, 16);
        px(ctx, 12, 15, OAK_WOOD.dark, 32, 28);
        px(ctx, 13, 16, OAK_WOOD.mid, 10, 25);
        px(ctx, 14, 17, OAK_WOOD.lit, 4, 21);
        px(ctx, 35, 17, OAK_WOOD.mid, 7, 24);
        // Vertical gnarled bark ridges
        px(ctx, 17, 19, OAK_WOOD.deep, 1, 18);
        px(ctx, 38, 20, OAK_WOOD.deep, 1, 17);
        // Lush overhanging emerald moss & bough crown across the top
        fillPixelEllipse(ctx, 28, 13, 21, 8, MOSS_GREEN.deep);
        fillPixelEllipse(ctx, 27, 11, 19, 7, MOSS_GREEN.dark);
        fillPixelEllipse(ctx, 24, 10, 14, 5, MOSS_GREEN.mid);
        fillPixelEllipse(ctx, 21, 9, 9, 3, MOSS_GREEN.lit);
        px(ctx, 18, 7, MOSS_GREEN.hi, 6, 1);
        // Arched dark hollow root doorway
        px(ctx, 20, 26, '#120b06', 16, 19);
        px(ctx, 22, 23, '#120b06', 12, 4);
        px(ctx, 24, 22, '#120b06', 8, 2);
        // Warm wooden doorway arch frame trim
        px(ctx, 19, 26, OAK_WOOD.lit, 1, 18);
        px(ctx, 36, 26, OAK_WOOD.deep, 1, 18);
        // Red & amber forest toadstools nestled at root tips
        px(ctx, 10, 41, '#f1f5f9', 2, 4);
        px(ctx, 8, 39, '#dc2626', 6, 3);
        px(ctx, 10, 39, '#fef2f2', 1, 1);
        px(ctx, 43, 42, '#f1f5f9', 2, 3);
        px(ctx, 41, 40, '#ea580c', 5, 2);
        px(ctx, 43, 40, '#fef08a', 1, 1);
      }),
      O
    )
  );

  // 4. Prospector Shaft — Craggy quarry rock cut by heavy oak A-frame mine timbers & iron rails
  sprites.set(
    'lair_prospector_shaft',
    applyPixelOutline(
      makeCanvas(56, 48, (ctx) => {
        // Layered craggy slate-granite quarry ridge
        px(ctx, 4, 34, DARK_SLATE_STONE.deep, 48, 11);
        px(ctx, 6, 23, DARK_SLATE_STONE.dark, 44, 19);
        px(ctx, 10, 14, DARK_SLATE_STONE.mid, 36, 16);
        px(ctx, 16, 8, DARK_SLATE_STONE.lit, 24, 9);
        px(ctx, 20, 7, DARK_SLATE_STONE.hi, 13, 3);
        // Sunlit stone shoulder facets
        px(ctx, 8, 25, DARK_SLATE_STONE.lit, 8, 7);
        px(ctx, 12, 16, DARK_SLATE_STONE.lit, 7, 5);
        px(ctx, 40, 26, DARK_SLATE_STONE.deep, 8, 14);
        // Pitch-black recessed mine shaft mouth
        px(ctx, 17, 20, '#090b10', 22, 25);
        // Heavy 3/4 oak mine support posts + beveled lintel beam (OAK_WOOD ramp)
        px(ctx, 12, 17, OAK_WOOD.dark, 6, 28);
        px(ctx, 13, 18, OAK_WOOD.lit, 3, 26);
        px(ctx, 13, 18, OAK_WOOD.hi, 1, 24);
        px(ctx, 38, 17, OAK_WOOD.deep, 6, 28);
        px(ctx, 39, 18, OAK_WOOD.mid, 3, 26);
        // Heavy overhanging timber lintel header
        px(ctx, 10, 13, OAK_WOOD.dark, 36, 7);
        px(ctx, 11, 13, OAK_WOOD.glint, 34, 1);
        px(ctx, 11, 14, OAK_WOOD.hi, 34, 2);
        px(ctx, 11, 16, OAK_WOOD.mid, 34, 2);
        px(ctx, 11, 18, OAK_WOOD.deep, 34, 2);
        // Forged iron corner plates & rivets
        px(ctx, 13, 15, WROUGHT_IRON.dark, 4, 4);
        px(ctx, 14, 16, WROUGHT_IRON.hi, 1, 1);
        px(ctx, 39, 15, WROUGHT_IRON.dark, 4, 4);
        px(ctx, 40, 16, WROUGHT_IRON.hi, 1, 1);
        // Wooden cross-ties & gleaming steel minecart rails emerging from shaft
        px(ctx, 20, 40, OAK_WOOD.dark, 16, 2);
        px(ctx, 20, 43, OAK_WOOD.dark, 16, 2);
        px(ctx, 22, 37, FORGED_STEEL.dark, 2, 9);
        px(ctx, 22, 37, FORGED_STEEL.hi, 1, 9);
        px(ctx, 32, 37, FORGED_STEEL.dark, 2, 9);
        px(ctx, 32, 37, FORGED_STEEL.hi, 1, 9);
      }),
      O
    )
  );

  // 5. Goblin Raider Hut — Crooked hand-planked oak hut with woven straw thatch & chimney
  sprites.set(
    'lair_goblin_hut',
    applyPixelOutline(
      makeCanvas(56, 48, (ctx) => {
        // Riveted wrought-iron stovepipe chimney on right slope
        px(ctx, 38, 5, WROUGHT_IRON.deep, 6, 15);
        px(ctx, 39, 6, WROUGHT_IRON.mid, 3, 13);
        px(ctx, 37, 5, WROUGHT_IRON.lit, 8, 2);
        // Patchwork oak plank walls (shared OAK_WOOD ramp)
        px(ctx, 9, 25, OAK_WOOD.dark, 38, 20);
        px(ctx, 10, 26, OAK_WOOD.mid, 36, 18);
        px(ctx, 10, 26, OAK_WOOD.deep, 36, 3); // roof eaves shadow
        for (let wx = 15; wx < 45; wx += 6) {
          px(ctx, wx, 27, OAK_WOOD.deep, 1, 17);
        }
        // Crooked peaked woven-thatch roof with sunlit gold-straw left slope
        for (let r = 0; r < 18; r++) {
          const left = Math.max(4, 26 - Math.round(r * 1.25));
          const right = Math.min(52, 29 + Math.round(r * 1.32));
          const y = 8 + r;
          const rw = right - left;
          px(ctx, left, y, '#8f5920', rw, 1);
          px(ctx, left + 1, y, '#bd7e34', Math.max(2, Math.round(rw * 0.52)), 1);
          px(ctx, left + 2, y, '#deb059', Math.max(1, Math.round(rw * 0.22)), 1);
          if (r % 3 === 1) {
            for (let tx = left + 2; tx < right - 2; tx += 4) {
              px(ctx, tx, y, '#6e4014', 1, 1);
            }
          }
        }
        // Jagged hanging thatch eaves fringe
        for (let ex = 5; ex < 50; ex += 4) {
          px(ctx, ex, 26, '#754617', 2, 2);
        }
        // Firelit timber doorway
        px(ctx, 21, 30, '#1a0e07', 14, 15);
        px(ctx, 20, 29, OAK_WOOD.lit, 16, 2);
        px(ctx, 20, 30, OAK_WOOD.dark, 2, 15);
        px(ctx, 34, 30, OAK_WOOD.deep, 2, 15);
        // Crimson goblin war-tag banner nailed beside door
        px(ctx, 12, 31, '#991b1b', 6, 10);
        px(ctx, 13, 31, '#dc2626', 4, 8);
        px(ctx, 14, 34, WARM_BRASS.hi, 2, 2);
      }),
      O
    )
  );

  // 6. Spider Hollow — Craggy layered dark-slate woodland rock cavern draped in pixel cobwebs!
  sprites.set(
    'lair_spider_hollow',
    applyPixelOutline(
      makeCanvas(56, 48, (ctx) => {
        // Broad irregular stepped craggy rock formation (zero smooth polygons!)
        px(ctx, 4, 35, DARK_SLATE_STONE.deep, 48, 10);
        px(ctx, 6, 26, DARK_SLATE_STONE.dark, 44, 17);
        px(ctx, 9, 18, DARK_SLATE_STONE.mid, 38, 15);
        px(ctx, 14, 11, DARK_SLATE_STONE.mid, 28, 11);
        px(ctx, 19, 8, DARK_SLATE_STONE.lit, 17, 6);
        px(ctx, 22, 7, DARK_SLATE_STONE.hi, 10, 2);
        // Chiseled boulder facets & deep rock cracks
        px(ctx, 8, 25, DARK_SLATE_STONE.lit, 10, 7);
        px(ctx, 11, 18, DARK_SLATE_STONE.lit, 8, 5);
        px(ctx, 7, 34, DARK_SLATE_STONE.mid, 9, 7);
        px(ctx, 38, 23, DARK_SLATE_STONE.deep, 11, 19);
        px(ctx, 15, 22, DARK_SLATE_STONE.deep, 1, 11);
        px(ctx, 39, 19, DARK_SLATE_STONE.deep, 1, 13);
        px(ctx, 10, 31, DARK_SLATE_STONE.deep, 6, 1);
        // Overhanging woodland moss patches clinging to the dark crag
        px(ctx, 15, 11, MOSS_GREEN.dark, 11, 3);
        px(ctx, 17, 10, MOSS_GREEN.mid, 7, 2);
        px(ctx, 34, 16, MOSS_GREEN.dark, 8, 3);
        px(ctx, 36, 16, MOSS_GREEN.mid, 4, 1);
        px(ctx, 6, 41, MOSS_GREEN.dark, 5, 3);
        px(ctx, 45, 42, MOSS_GREEN.dark, 5, 2);
        // Recessed arched dark cavern mouth
        px(ctx, 17, 25, '#070910', 22, 20);
        px(ctx, 19, 21, '#070910', 18, 5);
        px(ctx, 22, 19, '#070910', 12, 3);
        // Stone keystone rim edging the cavern arch
        px(ctx, 17, 21, DARK_SLATE_STONE.lit, 2, 4);
        px(ctx, 21, 18, DARK_SLATE_STONE.hi, 8, 1);
        px(ctx, 37, 21, DARK_SLATE_STONE.deep, 2, 4);
        // Crisp 1px pixel-art silver cobweb strands spanning the upper cavern arch!
        const webCol = '#cbd5e1';
        const webSoft = '#94a3b8';
        for (let i = 0; i < 8; i++) {
          px(ctx, 18 + i, 22 + Math.floor(i * 0.6), i % 2 === 0 ? webCol : webSoft, 1, 1);
          px(ctx, 37 - i, 23 + Math.floor(i * 0.55), i % 2 === 0 ? webCol : webSoft, 1, 1);
        }
        px(ctx, 20, 26, webSoft, 3, 1);
        px(ctx, 23, 25, webCol, 2, 1);
        px(ctx, 32, 26, webSoft, 4, 1);
        px(ctx, 22, 20, webCol, 1, 3);
        px(ctx, 33, 21, webCol, 1, 3);
        // Small silk egg-sac tucked in lower-left cave threshold
        px(ctx, 15, 40, '#e2e8f0', 4, 4);
        px(ctx, 16, 40, '#ffffff', 2, 2);
        px(ctx, 15, 43, '#94a3b8', 4, 1);
      }),
      O
    )
  );

  // 7. Blighted Root Cavern (and default atmospheric ancient root/stone archway)
  sprites.set(
    'lair_blight_burrow',
    applyPixelOutline(
      makeCanvas(56, 48, (ctx) => {
        // Ancient violet-slate crag wrapped in gnarled twilight roots
        px(ctx, 4, 35, '#251e30', 48, 10);
        px(ctx, 6, 25, '#372c47', 44, 18);
        px(ctx, 10, 17, '#4c3e61', 36, 16);
        px(ctx, 15, 10, '#64527d', 26, 10);
        px(ctx, 20, 8, '#816ca1', 15, 4);
        // Twisted dark wood roots gripping the rock arch
        px(ctx, 9, 19, '#2b1d2e', 5, 25);
        px(ctx, 10, 20, '#47314d', 2, 21);
        px(ctx, 42, 19, '#2b1d2e', 5, 25);
        px(ctx, 43, 21, '#47314d', 2, 20);
        px(ctx, 14, 13, '#38253d', 28, 3);
        // Shadowed root cavern opening
        px(ctx, 17, 24, '#090612', 22, 21);
        px(ctx, 19, 20, '#090612', 18, 5);
        px(ctx, 22, 18, '#090612', 12, 3);
        // Bioluminescent violet & emerald fungal caps clustered on the roots
        px(ctx, 7, 38, '#7e22ce', 7, 4);
        px(ctx, 8, 37, '#c084fc', 5, 2);
        px(ctx, 9, 37, '#f3e8ff', 2, 1);
        px(ctx, 42, 39, '#059669', 7, 4);
        px(ctx, 43, 38, '#34d399', 5, 2);
        px(ctx, 44, 38, '#d1fae5', 2, 1);
        px(ctx, 14, 15, '#c084fc', 4, 2);
        px(ctx, 37, 16, '#34d399', 4, 2);
      }),
      O
    )
  );

  return sprites;
}
