import type { PropKind } from '@lutik/shared';
import { applyPixelOutline, fillPixelEllipse, makeCanvas, px } from './pixelArt';
import {
  CANVAS_CLOTH,
  LANTERN_GLOW,
  OAK_WOOD,
  WARM_BRASS,
  WEATHERED_STONE,
  WORLD_INK,
  WROUGHT_IRON
} from './worldPalette';

const O = WORLD_INK.primary;

/**
 * Registers 11 high-craft town & wilderness storytelling props + richer wildflower patches
 * into the SceneryAtlas props map (pixel-locked to Lutik's 32px/tile ground grid).
 */
export function registerStorytellingProps(props: Map<PropKind, HTMLCanvasElement>): void {
  // 1. Wrought-Iron Civic Street Lamp (32x52 — 3/4 octagonal carved stone plinth, fluted iron pole, scroll bracket & faceted lantern!)
  props.set(
    'street_lamp',
    applyPixelOutline(
      makeCanvas(32, 52, (ctx) => {
        // Grounded 3/4 stepped octagonal stone plinth base (matches Watchhouse masonry & cobblestones)
        px(ctx, 9, 45, WEATHERED_STONE.deep, 14, 5);
        px(ctx, 10, 44, WEATHERED_STONE.dark, 12, 5);
        px(ctx, 10, 44, WEATHERED_STONE.mid, 8, 4);
        px(ctx, 11, 43, WEATHERED_STONE.lit, 10, 2); // 3/4 sunlit top ledge
        px(ctx, 11, 43, WEATHERED_STONE.hi, 6, 1);
        px(ctx, 15, 45, WEATHERED_STONE.deep, 1, 4); // stone block facet bevel
        // Forged iron base collar bolted into plinth
        px(ctx, 12, 40, WROUGHT_IRON.deep, 8, 4);
        px(ctx, 13, 40, WROUGHT_IRON.mid, 5, 3);
        px(ctx, 13, 40, WROUGHT_IRON.lit, 2, 2);
        // Tapered fluted wrought-iron lamppost shaft (sunlit left highlight, deep right shade)
        px(ctx, 14, 17, WROUGHT_IRON.deep, 4, 24);
        px(ctx, 14, 17, WROUGHT_IRON.dark, 3, 24);
        px(ctx, 15, 18, WROUGHT_IRON.lit, 1, 22);
        // Mid-shaft decorative iron ring band
        px(ctx, 13, 29, WROUGHT_IRON.dark, 6, 2);
        px(ctx, 13, 29, WROUGHT_IRON.lit, 3, 1);
        // Twin curved wrought-iron scroll brackets cradling the lantern gallery
        px(ctx, 11, 17, WROUGHT_IRON.deep, 10, 2);
        px(ctx, 11, 17, WROUGHT_IRON.mid, 6, 1);
        px(ctx, 9, 15, WROUGHT_IRON.dark, 3, 2);
        px(ctx, 9, 15, WROUGHT_IRON.lit, 2, 1);
        px(ctx, 20, 15, WROUGHT_IRON.deep, 3, 2);
        px(ctx, 12, 19, WROUGHT_IRON.dark, 2, 2);
        px(ctx, 18, 19, WROUGHT_IRON.deep, 2, 2);
        // Brass lantern base tray
        px(ctx, 11, 15, WARM_BRASS.dark, 10, 2);
        px(ctx, 12, 15, WARM_BRASS.lit, 5, 1);
        // Faceted 3/4 glass-and-iron lantern cage (tapers gently wider at top!)
        px(ctx, 10, 6, WROUGHT_IRON.deep, 12, 9);
        px(ctx, 11, 7, LANTERN_GLOW.warm, 10, 8);
        px(ctx, 12, 7, LANTERN_GLOW.bright, 7, 7);
        px(ctx, 13, 9, LANTERN_GLOW.core, 4, 4);
        // 3/4 vertical front iron mullions dividing 3 glass panes
        px(ctx, 13, 7, WROUGHT_IRON.dark, 1, 8);
        px(ctx, 18, 7, WROUGHT_IRON.deep, 1, 8);
        // Top eaves shadow inside lantern glass
        px(ctx, 11, 7, LANTERN_GLOW.ember, 10, 1);
        // Stepped 3/4 hipped iron lantern roof cap + brass spike finial
        px(ctx, 9, 5, WROUGHT_IRON.deep, 14, 2);
        px(ctx, 10, 5, WROUGHT_IRON.mid, 9, 1);
        px(ctx, 11, 3, WROUGHT_IRON.dark, 10, 2);
        px(ctx, 12, 3, WROUGHT_IRON.lit, 5, 1);
        px(ctx, 14, 1, WARM_BRASS.mid, 4, 2);
        px(ctx, 15, 1, WARM_BRASS.hi, 2, 1);
      }),
      O
    )
  );

  // 2. Covered Market Stall (54x46 — vibrant merchant booth with striped cloth awning & produce!)
  props.set(
    'market_stall',
    applyPixelOutline(
      makeCanvas(54, 46, (ctx) => {
        // Sturdy timber corner posts
        px(ctx, 6, 16, '#633b1c', 4, 27);
        px(ctx, 7, 17, '#8f582d', 1, 25);
        px(ctx, 44, 16, '#633b1c', 4, 27);
        px(ctx, 45, 17, '#8f582d', 1, 25);
        // Wooden merchant counter & lower slatted shelves
        px(ctx, 5, 29, '#7a4923', 44, 14);
        px(ctx, 5, 29, '#a66b3c', 44, 3);
        px(ctx, 5, 36, '#4f2d14', 44, 2);
        for (let sx = 11; sx < 44; sx += 7) {
          px(ctx, sx, 32, '#4f2d14', 1, 11);
        }
        // Colorful produce baskets, potions & rolled bolts on counter!
        // Red apples basket
        px(ctx, 9, 24, '#8f5e32', 11, 6);
        px(ctx, 10, 23, '#dc2626', 3, 3);
        px(ctx, 13, 22, '#ef4444', 3, 3);
        px(ctx, 16, 23, '#b91c1c', 3, 3);
        // Fresh golden loaves & green herbs basket
        px(ctx, 22, 24, '#8f5e32', 11, 6);
        px(ctx, 23, 22, '#eab308', 4, 3);
        px(ctx, 27, 23, '#facc15', 4, 3);
        // Gleaming vials & sapphire cloth bolt
        px(ctx, 35, 24, '#2563eb', 10, 5);
        px(ctx, 36, 23, '#60a5fa', 8, 2);
        px(ctx, 37, 20, '#22c55e', 3, 4);
        px(ctx, 41, 20, '#38bdf8', 3, 4);

        // Sloped Striped Gold-and-Cream Market Canopy!
        for (let r = 0; r < 14; r++) {
          const inset = Math.round((1 - r / 13) * 4);
          const rx = 3 + inset;
          const rw = 48 - inset * 2;
          for (let sx = 0; sx < rw; sx++) {
            const stripe = Math.floor((sx + inset) / 6) % 2 === 0;
            const col = stripe
              ? r < 3
                ? '#f59e0b'
                : r > 10
                  ? '#b45309'
                  : '#d97706'
              : r < 3
                ? '#fffbeb'
                : r > 10
                  ? '#d6ccb8'
                  : '#f5ecd9';
            px(ctx, rx + sx, 4 + r, col, 1, 1);
          }
        }
        // Scalloped hanging awning valance
        for (let vx = 4; vx < 48; vx += 6) {
          const isGold = ((vx - 4) / 6) % 2 === 0;
          px(ctx, vx, 18, isGold ? '#b45309' : '#e6dcc8', 5, 3);
          px(ctx, vx + 1, 21, isGold ? '#92400e' : '#c7bba3', 3, 1);
        }
      }),
      O
    )
  );

  // 3. Carved Stone Flower Planter Box (36x32 — lush blooming civic planter hugging stone plazas!)
  props.set(
    'flower_planter',
    applyPixelOutline(
      makeCanvas(36, 32, (ctx) => {
        // Carved sandstone planter trough
        px(ctx, 5, 19, '#948b7e', 26, 10);
        px(ctx, 4, 17, '#bab0a0', 28, 3);
        px(ctx, 6, 17, '#ded6c8', 24, 1);
        px(ctx, 5, 27, '#5e574e', 26, 2);
        // Sculpted stone relief panel
        px(ctx, 9, 22, '#736b60', 18, 4);
        px(ctx, 10, 22, '#aba293', 16, 1);
        // Overflowing lush greenery & colorful blossoms!
        fillPixelEllipse(ctx, 18, 14, 12, 5, '#1f5426');
        fillPixelEllipse(ctx, 17, 13, 10, 4, '#36803b');
        fillPixelEllipse(ctx, 16, 12, 8, 3, '#5cb54e');
        // Hanging trailing vine tips over stone lip
        px(ctx, 8, 18, '#2d6b32', 2, 4);
        px(ctx, 26, 18, '#2d6b32', 2, 5);
        // Vibrant rose, marigold & lavender flower clusters
        px(ctx, 9, 11, '#f43f5e', 3, 3);
        px(ctx, 10, 11, '#fda4af', 1, 1);
        px(ctx, 15, 9, '#facc15', 3, 3);
        px(ctx, 16, 9, '#fef9c3', 1, 1);
        px(ctx, 21, 10, '#f43f5e', 3, 3);
        px(ctx, 22, 10, '#fda4af', 1, 1);
        px(ctx, 25, 13, '#60a5fa', 3, 3);
        px(ctx, 12, 14, '#fef08a', 2, 2);
      }),
      O
    )
  );

  // 4. Town Plaza Bench (42x32 — true 3/4 top-down carved oak & wrought-iron scroll park bench!)
  props.set(
    'town_bench',
    applyPixelOutline(
      makeCanvas(42, 32, (ctx) => {
        // Rear support posts & curved wrought-iron end-frame legs (visible 3/4 depth!)
        px(ctx, 6, 13, WROUGHT_IRON.deep, 3, 16);
        px(ctx, 7, 13, WROUGHT_IRON.mid, 1, 14);
        px(ctx, 33, 13, WROUGHT_IRON.deep, 3, 16);
        px(ctx, 34, 13, WROUGHT_IRON.mid, 1, 14);
        // Splayed iron foot pads gripping the cobblestone
        px(ctx, 5, 27, WROUGHT_IRON.deep, 5, 2);
        px(ctx, 32, 27, WROUGHT_IRON.deep, 5, 2);
        // Curved iron armrests & decorative back brackets
        px(ctx, 4, 17, WROUGHT_IRON.dark, 5, 2);
        px(ctx, 5, 17, WROUGHT_IRON.lit, 3, 1);
        px(ctx, 33, 17, WROUGHT_IRON.dark, 5, 2);
        px(ctx, 34, 17, WROUGHT_IRON.lit, 3, 1);
        px(ctx, 13, 12, WROUGHT_IRON.deep, 2, 9);
        px(ctx, 27, 12, WROUGHT_IRON.deep, 2, 9);

        // Sloped 3/4 Oak Backrest Planks (upper & lower slats with sunlit top bevels & wood grain!)
        px(ctx, 7, 9, OAK_WOOD.dark, 28, 5);
        px(ctx, 8, 9, OAK_WOOD.hi, 26, 1);
        px(ctx, 8, 10, OAK_WOOD.lit, 25, 2);
        px(ctx, 8, 12, OAK_WOOD.mid, 25, 1);
        px(ctx, 8, 13, OAK_WOOD.deep, 26, 1);
        px(ctx, 18, 10, OAK_WOOD.dark, 1, 3); // vertical board seam
        px(ctx, 28, 10, OAK_WOOD.dark, 1, 3);

        px(ctx, 7, 15, OAK_WOOD.dark, 28, 4);
        px(ctx, 8, 15, OAK_WOOD.lit, 26, 1);
        px(ctx, 8, 16, OAK_WOOD.mid, 25, 2);
        px(ctx, 8, 18, OAK_WOOD.deep, 26, 1);

        // Deep 3/4 Top-Down Oak Seat Deck (visible sunlit seat top plane + shaded front thickness lip!)
        px(ctx, 4, 19, OAK_WOOD.dark, 34, 7);
        px(ctx, 5, 19, OAK_WOOD.glint, 32, 1); // rear sunlit catchlight edge
        px(ctx, 5, 20, OAK_WOOD.hi, 32, 2); // sunlit top seat plank 1
        px(ctx, 5, 22, OAK_WOOD.dark, 32, 1); // plank slat groove
        px(ctx, 5, 23, OAK_WOOD.lit, 32, 1); // sunlit top seat plank 2
        px(ctx, 5, 24, OAK_WOOD.mid, 32, 1); // curved front seat lip
        px(ctx, 5, 25, OAK_WOOD.deep, 32, 2); // shaded front apron & underside
        // Subtle vertical seat plank joints
        px(ctx, 14, 20, OAK_WOOD.dark, 1, 4);
        px(ctx, 27, 20, OAK_WOOD.dark, 1, 4);

        // Under-seat iron stretcher crossbar & warm brass carriage bolts
        px(ctx, 9, 27, WROUGHT_IRON.deep, 24, 1);
        px(ctx, 8, 11, WARM_BRASS.lit, 1, 1);
        px(ctx, 33, 11, WARM_BRASS.lit, 1, 1);
        px(ctx, 8, 21, WARM_BRASS.lit, 1, 1);
        px(ctx, 33, 21, WARM_BRASS.lit, 1, 1);
      }),
      O
    )
  );

  // 5. Handcrafted Iron-Banded Oak Barrel Cluster (38x32 — authentic curved-stave medieval barrels & resting keg!)
  props.set(
    'barrel_cluster',
    applyPixelOutline(
      makeCanvas(38, 32, (ctx) => {
        const drawOakBarrel = (cx: number, topY: number, bellyW: number, h: number, shadeShift = false) => {
          const woodHi = shadeShift ? '#a86f3c' : '#c2854c';
          const woodLit = shadeShift ? '#8f592c' : '#a66b38';
          const woodMid = shadeShift ? '#6e421f' : '#824f26';
          const woodShade = shadeShift ? '#4f2d14' : '#5c3517';
          const woodDark = '#381e0c';

          // Bulging curved oak stave body (narrower at top/bottom, swelling naturally at middle belly!)
          for (let r = 0; r < h; r++) {
            const t = h <= 1 ? 0.5 : r / (h - 1);
            const bulge = Math.sin(t * Math.PI);
            const rowW = Math.round(bellyW - 2 + bulge * 2);
            const x0 = Math.round(cx - rowW / 2);
            const y = topY + r;
            px(ctx, x0, y, woodMid, rowW, 1);
            // Cylindrical 3D oak lighting (sunlit left stave -> warm mid -> deep right curve)
            px(ctx, x0, y, woodLit, Math.max(2, Math.round(rowW * 0.44)), 1);
            px(ctx, x0 + 1, y, woodHi, Math.max(1, Math.round(rowW * 0.2)), 1);
            px(ctx, x0 + Math.round(rowW * 0.68), y, woodShade, Math.max(2, Math.ceil(rowW * 0.32)), 1);
            px(ctx, x0 + rowW - 1, y, woodDark, 1, 1);

            // Subtle vertical curved oak stave seams
            const s1 = x0 + Math.round(rowW * 0.28);
            const s2 = x0 + Math.round(rowW * 0.54);
            const s3 = x0 + Math.round(rowW * 0.78);
            px(ctx, s1, y, woodShade, 1, 1);
            px(ctx, s2, y, woodShade, 1, 1);
            px(ctx, s3, y, woodDark, 1, 1);
          }

          // Curved forged wrought-iron hoops following cylindrical perspective (dipping 1px in center!)
          for (const hoopFrac of [0.27, 0.72]) {
            const hy = topY + Math.round(h * hoopFrac);
            const t = hoopFrac;
            const rowW = Math.round(bellyW - 2 + Math.sin(t * Math.PI) * 2);
            const x0 = Math.round(cx - rowW / 2);
            px(ctx, x0, hy, '#2a2e36', rowW, 2);
            px(ctx, x0 + 2, hy + 1, '#23272e', Math.max(2, rowW - 4), 2);
            // Sunlit brushed-iron specular highlight & rivet on left belly
            px(ctx, x0 + 1, hy, '#687382', Math.max(2, Math.round(rowW * 0.28)), 1);
            px(ctx, x0 + 3, hy + 1, '#94a3b8', 1, 1);
          }

          // Recessed circular oak barrel top with dark bevel lip & planked lid
          const rimRx = Math.max(4, Math.floor((bellyW - 2) / 2));
          fillPixelEllipse(ctx, cx, topY + 1, rimRx, 3, '#3b210e');
          fillPixelEllipse(ctx, cx, topY + 1, rimRx - 1, 2, '#c99059');
          fillPixelEllipse(ctx, cx, topY + 1, Math.max(2, rimRx - 2), 1, '#8c582b');
          // Subtle recessed shadow along top back inside rim + lid plank seam
          px(ctx, cx - rimRx + 2, topY, '#4d2b13', Math.max(2, (rimRx - 2) * 2), 1);
          px(ctx, cx - rimRx + 3, topY + 1, '#5e3618', Math.max(2, (rimRx - 3) * 2), 1);
        };

        // 1. Rear-right standing oak cask (slightly darker/recessed in back)
        drawOakBarrel(22, 8, 13, 17, true);
        // 2. Front-left main harbor oak barrel overlapping cleanly in foreground
        drawOakBarrel(11, 12, 14, 17, false);
        // 3. Resting horizontal oak cider keg nestled at bottom-right showing recessed circular end-head!
        px(ctx, 21, 20, '#6e421f', 12, 9);
        px(ctx, 22, 20, '#9c6434', 10, 3);
        px(ctx, 22, 21, '#ba7e47', 8, 1);
        px(ctx, 21, 26, '#3d220e', 12, 3);
        // Vertical iron bands wrapping the resting keg
        px(ctx, 24, 20, '#2a2e36', 2, 9);
        px(ctx, 24, 21, '#687382', 1, 2);
        px(ctx, 29, 20, '#2a2e36', 2, 9);
        // Circular wooden barrel head on right face with recessed rim & cork bung
        fillPixelEllipse(ctx, 32, 24, 3, 4, '#3b210e');
        fillPixelEllipse(ctx, 32, 24, 2, 3, '#b87d48');
        px(ctx, 31, 24, '#593317', 3, 1);
        px(ctx, 32, 23, '#3b210e', 1, 1);
      }),
      O
    )
  );

  // 6. Ancient Mossy Stone Ruin Archway (64x56 — dramatic walkable wilderness landmark!)
  props.set(
    'ruin_arch',
    applyPixelOutline(
      makeCanvas(64, 56, (ctx) => {
        // Left weathered ashlar stone pillar
        px(ctx, 6, 18, '#6e6a62', 14, 35);
        px(ctx, 7, 19, '#948f84', 6, 33);
        px(ctx, 16, 19, '#4c4943', 4, 33);
        px(ctx, 4, 48, '#858075', 18, 5);
        // Right weathered stone pillar
        px(ctx, 44, 18, '#6e6a62', 14, 35);
        px(ctx, 45, 19, '#948f84', 6, 33);
        px(ctx, 54, 19, '#4c4943', 4, 33);
        px(ctx, 42, 48, '#858075', 18, 5);
        // Stone block joints on pillars
        for (let py = 25; py < 48; py += 7) {
          px(ctx, 6, py, '#3b3833', 14, 1);
          px(ctx, 44, py, '#3b3833', 14, 1);
        }
        // Carved semicircular stone keystone arch spanning across top!
        for (let ax = 8; ax < 56; ax++) {
          const dx = (ax - 32) / 24;
          const archOuterY = Math.round(6 + dx * dx * 12);
          const archInnerY = Math.round(16 + dx * dx * 16);
          const h = Math.max(4, archInnerY - archOuterY);
          px(ctx, ax, archOuterY, '#7d786f', 1, h);
          px(ctx, ax, archOuterY, '#aba598', 1, 3);
          px(ctx, ax, archOuterY + h - 2, '#47443e', 1, 2);
        }
        // Central carved keystone with weathered rune mark
        px(ctx, 29, 4, '#9e988c', 6, 12);
        px(ctx, 30, 5, '#c4beb2', 4, 4);
        px(ctx, 31, 8, '#47443e', 2, 5);
        // Crumbled broken stone notch & hanging emerald ivy/moss!
        px(ctx, 12, 10, '#2c5e28', 12, 5);
        px(ctx, 14, 9, '#4f943c', 8, 3);
        px(ctx, 18, 15, '#3b7a30', 3, 9);
        px(ctx, 43, 8, '#2c5e28', 10, 6);
        px(ctx, 45, 7, '#5aa343', 6, 3);
        px(ctx, 47, 14, '#3b7a30', 3, 12);
        px(ctx, 46, 24, '#67b34c', 2, 4);
        // Ground moss & fallen stone rubble at base
        px(ctx, 6, 51, '#3b7a30', 8, 2);
        px(ctx, 50, 51, '#3b7a30', 8, 2);
      }),
      O
    )
  );

  // 7. Crumbled Fluted Ruin Pillar (32x46 — mossy ancient column framing ruins & sacred groves!)
  props.set(
    'ruin_pillar',
    applyPixelOutline(
      makeCanvas(32, 46, (ctx) => {
        // Stepped square plinth
        px(ctx, 7, 37, '#6b675f', 18, 6);
        px(ctx, 8, 37, '#999489', 16, 2);
        px(ctx, 9, 34, '#7d786e', 14, 4);
        // Fluted cylindrical stone column shaft with jagged broken top!
        px(ctx, 10, 14, '#858075', 12, 21);
        px(ctx, 10, 15, '#aba598', 4, 20);
        px(ctx, 19, 14, '#545049', 3, 21);
        // Vertical fluting grooves
        px(ctx, 13, 16, '#5c5850', 1, 18);
        px(ctx, 17, 15, '#47443e', 1, 19);
        // Jagged broken crown
        px(ctx, 10, 10, '#aba598', 5, 5);
        px(ctx, 15, 12, '#858075', 4, 3);
        px(ctx, 19, 13, '#5c5850', 3, 2);
        // Climbing moss & ivy wreath
        px(ctx, 10, 18, '#2d6629', 11, 4);
        px(ctx, 11, 17, '#58a343', 7, 2);
        px(ctx, 17, 22, '#3c8032', 4, 7);
        px(ctx, 11, 35, '#3c8032', 5, 3);
      }),
      O
    )
  );

  // 8. Carved Stone Trail Milestone Cairn (36x42 — grounded weathered granite stele with nested base boulders & carved compass star!)
  props.set(
    'waymarker',
    applyPixelOutline(
      makeCanvas(36, 42, (ctx) => {
        // Broad irregular foundation plinth & nested flank stones anchoring the stele deeply into sand, grass, or dirt!
        px(ctx, 7, 33, '#575148', 22, 6);
        px(ctx, 8, 32, '#7d7569', 20, 4);
        px(ctx, 9, 32, '#9e9587', 11, 2);
        px(ctx, 7, 37, '#3d3832', 22, 2);
        // Nested left & right anchor fieldstones gripping the ground organically
        px(ctx, 4, 34, '#6b6459', 6, 5);
        px(ctx, 5, 34, '#948b7e', 4, 2);
        px(ctx, 4, 37, '#423d36', 6, 2);
        px(ctx, 26, 35, '#5c554c', 6, 4);
        px(ctx, 27, 35, '#827a6e', 3, 2);
        px(ctx, 26, 37, '#3d3832', 6, 2);

        // Chiseled tapered stone obelisk body (broader sturdy silhouette — NOT a skinny floating stick!)
        for (let row = 0; row < 25; row++) {
          const y = 9 + row;
          const halfW = Math.round(5 + (row / 24) * 3.2);
          const x0 = 18 - halfW;
          const w = halfW * 2;
          // Sunlit warm top-left stone face -> weathered slate midtone -> shaded right bevel
          px(ctx, x0, y, '#7d766b', w, 1);
          px(ctx, x0, y, '#a69e90', Math.max(2, Math.floor(w * 0.42)), 1);
          px(ctx, x0, y, '#bfb7a8', 1, 1);
          px(ctx, x0 + Math.floor(w * 0.7), y, '#544e46', Math.max(2, Math.ceil(w * 0.3)), 1);
        }
        // Weathered chamfered stone cap with subtle sunlit chisel ridge
        px(ctx, 14, 7, '#a69e90', 8, 3);
        px(ctx, 15, 6, '#c7bfb0', 6, 2);
        px(ctx, 16, 6, '#ded7ca', 3, 1);
        // Subtle mason's stone seam & chipped corner wear
        px(ctx, 12, 27, '#4d4740', 12, 1);
        px(ctx, 13, 28, '#948c7f', 6, 1);
        px(ctx, 19, 13, '#4d4740', 3, 1);

        // Recessed carved trail crest tablet with warm weathered-bronze compass star
        px(ctx, 14, 15, '#47423b', 8, 9);
        px(ctx, 15, 16, '#36322c', 6, 7);
        px(ctx, 17, 17, '#d9a441', 2, 5);
        px(ctx, 16, 19, '#d9a441', 4, 1);
        px(ctx, 17, 18, '#fef08a', 1, 2);
      }),
      O
    )
  );

  // 9. Gnarled Weathered Fallen Oak Log (48x32 — organic tapered trunk with splayed root butt, bark grain, moss & bracket fungi!)
  props.set(
    'fallen_log',
    applyPixelOutline(
      makeCanvas(48, 32, (ctx) => {
        // Splayed broken root flare on the left gripping the earth organically
        px(ctx, 3, 22, '#4a2b13', 7, 5);
        px(ctx, 4, 22, '#734522', 4, 2);
        px(ctx, 5, 14, '#5c3619', 5, 4);
        px(ctx, 6, 14, '#87542b', 3, 2);

        // Organic gently-tapered weathered oak trunk (thicker left root-butt -> slender splintered right end)
        for (let sx = 0; sx < 34; sx++) {
          const x = 7 + sx;
          const taperTop = sx < 10 ? 0 : sx < 24 ? 1 : 2;
          const taperBot = sx < 26 ? 0 : 1;
          const yTop = 15 + taperTop;
          const yBot = 27 - taperBot;
          const h = yBot - yTop;
          px(ctx, x, yTop, '#5e381b', 1, h);
          px(ctx, x, yTop, '#8c582e', 1, Math.max(2, Math.floor(h * 0.42)));
          px(ctx, x, yTop + 1, '#ad7240', 1, 2);
          px(ctx, x, yBot - 3, '#3b210e', 1, 3);
        }
        // Horizontal bark furrows & weathered grain knots
        px(ctx, 14, 19, '#3d220e', 8, 1);
        px(ctx, 24, 22, '#3d220e', 9, 1);
        px(ctx, 17, 23, '#472811', 5, 1);
        // Dark hollow knot cavity in trunk face
        px(ctx, 29, 19, '#261409', 4, 3);
        px(ctx, 30, 20, '#170c05', 2, 2);

        // Aged warm heartwood cut/split grain on left end
        fillPixelEllipse(ctx, 8, 21, 3, 5, '#6e4220');
        fillPixelEllipse(ctx, 8, 21, 2, 3, '#2b170b');

        // Splintered weathered upper branch stub forking off right end
        px(ctx, 39, 14, '#6b401e', 5, 5);
        px(ctx, 40, 14, '#9c6638', 3, 2);
        px(ctx, 41, 18, '#543016', 4, 4);
        px(ctx, 42, 18, '#b5814e', 2, 2);

        // Natural dappled woodland moss cushion draping across upper bark
        px(ctx, 15, 15, '#2d5c24', 13, 4);
        px(ctx, 17, 14, '#4c8734', 9, 3);
        px(ctx, 19, 14, '#6fad49', 5, 1);
        px(ctx, 32, 17, '#35692a', 5, 2);

        // Subtle warm-ochre & cream woodland shelf/bracket fungi hugging the mossy bark (authentic fantasy forest detail!)
        px(ctx, 19, 12, '#a1622a', 5, 2);
        px(ctx, 20, 11, '#e8cfa0', 4, 2);
        px(ctx, 21, 11, '#f7ebd2', 2, 1);
        px(ctx, 24, 13, '#8f5220', 4, 2);
        px(ctx, 25, 12, '#dec08e', 3, 1);
      }),
      O
    )
  );

  // 10. Adventurer's Canvas Hunter Tent (54x42 — 3/4 frontier ranger ridge tent with tied flaps, guy-lines & bedroll!)
  props.set(
    'hunter_tent',
    applyPixelOutline(
      makeCanvas(54, 42, (ctx) => {
        // Grounded 3/4 canvas A-frame ridge tent pitched on oak timber poles!
        for (let r = 0; r < 27; r++) {
          const y = 11 + r;
          const left = Math.round(22 - r * 0.72);
          const right = Math.round(36 + r * 0.54);
          const w = right - left;
          // Sunlit left canvas slope + shaded right side slope using unified CANVAS_CLOTH ramp
          px(ctx, left, y, CANVAS_CLOTH.mid, w, 1);
          px(ctx, left, y, CANVAS_CLOTH.lit, Math.max(3, Math.round(w * 0.44)), 1);
          px(ctx, left + 1, y, CANVAS_CLOTH.hi, Math.max(2, Math.round(w * 0.16)), 1);
          px(ctx, Math.round(left + w * 0.62), y, CANVAS_CLOTH.dark, Math.max(3, Math.round(w * 0.38)), 1);
          px(ctx, Math.round(left + w * 0.84), y, CANVAS_CLOTH.deep, Math.max(2, Math.round(w * 0.16)), 1);
          // Horizontal stitched canvas panel seams & subtle fabric drape folds
          if (r === 8 || r === 17) px(ctx, left + 2, y, CANVAS_CLOTH.deep, w - 4, 1);
          if (r > 6 && r < 25) {
            px(ctx, Math.round(left + w * 0.62), y, CANVAS_CLOTH.deep, 1, 1);
          }
        }
        // Bottom weathered mud-skirt trim hugging the ground
        px(ctx, 4, 36, CANVAS_CLOTH.deep, 46, 2);

        // Dark shadowed tent doorway + rolled-back tied canvas entrance flaps + crimson bedroll & warm glow!
        for (let r = 0; r < 18; r++) {
          const hw = Math.round(1 + r * 0.48);
          px(ctx, 23 - hw, 20 + r, '#1d140f', hw * 2, 1);
        }
        // Folded canvas doorway trim catching warm light
        px(ctx, 21, 20, CANVAS_CLOTH.hi, 2, 5);
        px(ctx, 18, 25, CANVAS_CLOTH.lit, 2, 6);
        px(ctx, 15, 31, CANVAS_CLOTH.mid, 2, 6);
        px(ctx, 24, 20, CANVAS_CLOTH.mid, 2, 5);
        px(ctx, 27, 25, CANVAS_CLOTH.dark, 2, 6);
        px(ctx, 30, 31, CANVAS_CLOTH.deep, 2, 6);
        // Cozy rolled crimson camp bedroll & tiny glowing amber lantern inside doorway
        px(ctx, 17, 34, '#7f1d1d', 10, 4);
        px(ctx, 18, 34, '#dc2626', 8, 2);
        px(ctx, 19, 34, '#f87171', 5, 1);
        px(ctx, 27, 34, WARM_BRASS.dark, 3, 4);
        px(ctx, 28, 35, LANTERN_GLOW.bright, 1, 2);

        // Oak timber ridgepole with crossed X-end stakes (unified OAK_WOOD ramp)
        px(ctx, 21, 7, OAK_WOOD.dark, 4, 6);
        px(ctx, 22, 7, OAK_WOOD.hi, 2, 4);
        px(ctx, 35, 8, OAK_WOOD.dark, 4, 5);
        px(ctx, 36, 8, OAK_WOOD.lit, 2, 3);
        px(ctx, 22, 9, OAK_WOOD.mid, 15, 3);
        px(ctx, 23, 9, OAK_WOOD.hi, 13, 1);
        px(ctx, 22, 11, OAK_WOOD.deep, 15, 1);

        // Taut hemp guy-lines & driven oak corner pegs
        px(ctx, 4, 34, CANVAS_CLOTH.dark, 2, 2);
        px(ctx, 2, 36, OAK_WOOD.dark, 3, 4);
        px(ctx, 3, 36, OAK_WOOD.lit, 1, 2);
        px(ctx, 49, 34, CANVAS_CLOTH.dark, 2, 2);
        px(ctx, 50, 36, OAK_WOOD.dark, 3, 4);
        px(ctx, 51, 36, OAK_WOOD.lit, 1, 2);
      }),
      O
    )
  );

  // 11. Pondside Lily Pads & Reeds (32x32 — lush ground/shoreline water-edge foliage!)
  props.set(
    'lily_pads',
    makeCanvas(32, 32, (ctx) => {
      // Subtle translucent pond ripple ring & deep underwater pad shadows
      fillPixelEllipse(ctx, 11, 18, 7, 4, 'rgba(186, 238, 255, 0.24)');
      fillPixelEllipse(ctx, 11, 18, 6, 4, 'rgba(12, 38, 46, 0.30)');
      fillPixelEllipse(ctx, 11, 17, 5, 3, '#1d572c');
      fillPixelEllipse(ctx, 10, 16, 4, 2, '#3d8f44');
      px(ctx, 8, 15, '#6ec45e', 3, 1);
      px(ctx, 10, 17, '#276e35', 2, 1); // center leaf vein
      px(ctx, 14, 17, 'rgba(42, 128, 172, 0.92)', 2, 1); // classic lily notch

      fillPixelEllipse(ctx, 22, 22, 6, 3, 'rgba(186, 238, 255, 0.22)');
      fillPixelEllipse(ctx, 22, 22, 5, 3, 'rgba(12, 38, 46, 0.30)');
      fillPixelEllipse(ctx, 22, 21, 4, 2, '#1a4f28');
      fillPixelEllipse(ctx, 21, 20, 3, 1, '#52b052');
      px(ctx, 20, 20, '#85d672', 2, 1);
      px(ctx, 25, 21, 'rgba(42, 128, 172, 0.9)', 1, 1);

      // Layered pink-and-cream floating water-lily lotus blossom
      px(ctx, 9, 15, '#db5495', 5, 1);
      px(ctx, 10, 14, '#f472b6', 3, 2);
      px(ctx, 11, 13, '#fdf2f8', 2, 2);
      px(ctx, 11, 15, '#fde047', 1, 1);

      // Gently curved shoreline cattail reeds & slender leaves in upper-right
      px(ctx, 22, 10, '#225225', 2, 9);
      px(ctx, 21, 6, '#265c29', 2, 5);
      px(ctx, 21, 6, '#6e3b19', 2, 4); // velvety cattail head
      px(ctx, 21, 6, '#945326', 1, 3);
      px(ctx, 25, 11, '#317331', 2, 9);
      px(ctx, 26, 8, '#388537', 2, 4);
      px(ctx, 26, 8, '#6e3b19', 2, 3);
      px(ctx, 26, 8, '#945326', 1, 2);
      px(ctx, 20, 14, '#4c9944', 1, 5);
      px(ctx, 27, 15, '#4c9944', 1, 5);
    })
  );

  // 12. Destroyed Shipwreck — The Dawnrunner (112x70 — dramatically heeled, broken-in-two wooden hull with exposed curved oak ribs, snapped mast, tattered collapsed sail & seamless buried beach sand drifts!)
  {
    const wreckCanvas = applyPixelOutline(
      makeCanvas(112, 70, (ctx) => {
        // ── A. Tilted, Split-In-Half Rear/Stern Hull (Right half: x=54..102, heeled up toward stern!) ──
        for (let sx = 0; sx < 46; sx++) {
          const x = 56 + sx;
          // Stern tilts upward ~12px toward the right transom, tapering sharply into the keel below
          const deckY = Math.round(35 - sx * 0.25);
          const keelCurve = sx > 34 ? Math.round((sx - 34) * 0.95) : 0;
          const keelY = Math.round(59 - sx * 0.16 - keelCurve);
          // Jagged torn break edge on the left side of the stern half (sx 0..8)
          const jaggedMin = sx < 7 ? (sx % 3 === 0 ? 5 : sx % 2 === 0 ? 2 : 0) : 0;
          const topY = deckY + jaggedMin;
          const h = keelY - topY;
          if (h <= 2) continue;

          for (let r = 0; r < h; r++) {
            const y = topY + r;
            const frac = r / Math.max(1, h - 1);
            let col = '#6e401e';
            if (r < 2) col = '#bf834b'; // sunlit upper gunwale rail
            else if (frac < 0.34) col = '#8c552a';
            else if (frac < 0.68) col = '#693d1c';
            else col = '#472710';
            if (r > 3 && r % 4 === 0) col = '#331b0b'; // horizontal hull strake plank seams
            px(ctx, x, y, col, 1, 1);
          }
        }
        // Raised quarterdeck stern transom rim & broken wooden railing posts on right!
        px(ctx, 78, 20, '#855027', 24, 6);
        px(ctx, 79, 19, '#bd814a', 22, 2);
        px(ctx, 81, 22, '#24160e', 17, 4); // shadowed broken deck recess
        // Uneven snapped railing balusters (some standing, one snapped low!)
        px(ctx, 80, 14, '#734420', 2, 6);
        px(ctx, 86, 15, '#734420', 2, 5);
        px(ctx, 92, 17, '#734420', 2, 3); // snapped short post
        px(ctx, 98, 12, '#734420', 3, 8);
        px(ctx, 99, 12, '#b87c45', 1, 7);
        px(ctx, 79, 14, '#a86e3b', 10, 2); // remaining broken rail beam
        // Tilted broken wooden ship's steering wheel peeking above quarterdeck!
        fillPixelEllipse(ctx, 90, 16, 4, 4, '#593418');
        fillPixelEllipse(ctx, 90, 16, 2, 2, '#24160e');
        px(ctx, 89, 11, '#b87c45', 2, 10);
        px(ctx, 85, 15, '#b87c45', 10, 2);
        px(ctx, 89, 15, '#eab308', 2, 2); // brass wheel hub
        // Small darkened round hull porthole in the stern side planking
        fillPixelEllipse(ctx, 84, 34, 3, 3, '#3b210e');
        fillPixelEllipse(ctx, 84, 34, 2, 2, '#17100c');
        px(ctx, 83, 33, '#85582e', 1, 1);

        // ── B. Gaping Crushed Midship Breach & Iconic Exposed Curved Oak Ribcage (x=34..60) ──
        // Dark hollow shadowed interior hold visible inside the smashed ship carcass!
        for (let bx = 35; bx <= 60; bx++) {
          const topGap = Math.round(37 - (bx - 35) * 0.12);
          const botGap = 59;
          px(ctx, bx, topGap, '#21140d', 1, botGap - topGap);
          if (bx > 39 && bx < 57) {
            px(ctx, bx, topGap + 4, '#140c07', 1, Math.max(4, botGap - topGap - 8));
          }
        }
        // 5 Iconic Curved Exposed Oak Ship Ribs arching up out of the broken carcass!
        const ribSpecs: Array<[number, number, number]> = [
          [38, 30, 56],
          [43, 27, 57],
          [48, 25, 57],
          [53, 26, 57],
          [58, 29, 56]
        ];
        for (const [rx, topY, botY] of ribSpecs) {
          const span = botY - topY;
          for (let i = 0; i < span; i++) {
            const t = i / Math.max(1, span - 1);
            // Graceful outward whale-rib arch curving slightly left as it rises from keel!
            const curveX = rx - Math.round(Math.sin(t * Math.PI) * 3.2);
            const y = topY + i;
            px(ctx, curveX, y, '#734520', 3, 1);
            px(ctx, curveX, y, '#bd814a', 1, 1); // sunlit inner rib edge
            px(ctx, curveX + 2, y, '#3d210d', 1, 1);
          }
          // Jagged splintered rib tip
          px(ctx, rx - 1, topY - 1, '#d19860', 2, 2);
        }
        // Uneven jagged splintered hull planks poking inward from both broken halves across the breach!
        px(ctx, 34, 41, '#8c552a', 8, 3);
        px(ctx, 35, 48, '#6e401e', 11, 3);
        px(ctx, 51, 39, '#996032', 8, 3);
        px(ctx, 53, 46, '#70421e', 7, 3);

        // Jagged dark coastal reef rock jutting up through the smashed midship keel!
        px(ctx, 43, 46, '#475059', 14, 13);
        px(ctx, 45, 42, '#64707c', 10, 11);
        px(ctx, 47, 40, '#8d99a6', 5, 5);
        px(ctx, 48, 40, '#b5c0cc', 2, 2);
        px(ctx, 51, 45, '#333b42', 5, 9);

        // ── C. Shattered Forward Bow / Prow Half (Left: x=10..38, pitched nose-down into beach sand!) ──
        for (let sx = 0; sx < 28; sx++) {
          const x = 10 + sx;
          // Bow curves up sharply to a pointed ship prow at left, plunging nose-down into sand!
          const prowLift = sx < 8 ? Math.round((8 - sx) * 0.9) : 0;
          const deckY = Math.round(38 - prowLift + sx * 0.08);
          const bowBottomLift = sx < 10 ? Math.round((10 - sx) * 1.45) : 0;
          const keelY = Math.min(60, 58 - bowBottomLift);
          // Splintered torn right edge of the broken bow half
          const tearCut = sx > 22 ? (sx % 2 === 0 ? 4 : 1) : 0;
          const topY = deckY + tearCut;
          const h = keelY - topY;
          if (h <= 2) continue;

          for (let r = 0; r < h; r++) {
            const y = topY + r;
            const frac = r / Math.max(1, h - 1);
            let col = '#6e401e';
            if (r < 2) col = '#c2864d';
            else if (frac < 0.38) col = '#91592d';
            else if (frac < 0.72) col = '#6b3e1b';
            else col = '#452610';
            if (r > 3 && r % 4 === 0) col = '#331b0b';
            px(ctx, x, y, col, 1, 1);
          }
        }
        // Cracked upturned bowsprit spar jutting diagonally up-left with dangling frayed rope!
        for (let i = 0; i < 13; i++) {
          const bx = 13 - i;
          const by = 32 - Math.round(i * 0.52);
          px(ctx, bx, by, '#6e401e', 4, 3);
          px(ctx, bx, by, '#b87d48', 2, 1);
        }
        // Dangling tattered hemp rope hanging off snapped bowsprit tip
        px(ctx, 4, 29, '#c7a76f', 1, 6);
        px(ctx, 5, 34, '#a68753', 1, 5);
        px(ctx, 6, 38, '#c7a76f', 1, 4);

        // ── D. Snapped Mainmast Stump + Collapsed Upper Mast & Tattered Sail on the Beach! ──
        // Jagged splintered mainmast stump leaning slightly left on the tilted aft deck
        for (let i = 0; i < 20; i++) {
          const mx = 66 - Math.round(i * 0.14);
          const my = 33 - i;
          px(ctx, mx, my, '#633919', 5, 1);
          px(ctx, mx + 1, my, '#a86e3b', 2, 1);
        }
        // Jagged splintered snap-points at top of mast stump
        px(ctx, 63, 11, '#c98e55', 2, 3);
        px(ctx, 66, 12, '#8c5529', 2, 2);

        // Collapsed snapped upper mast lying diagonally down across the shattered bow onto the sand!
        for (let i = 0; i < 40; i++) {
          const sx = 63 - i;
          const sy = 15 + Math.round(i * 0.96);
          px(ctx, sx, sy, '#5e3618', 4, 3);
          px(ctx, sx, sy, '#a66c3a', 2, 1);
        }
        // Broken horizontal yardarm spar angled beside the collapsed mast tip on the sand
        for (let i = 0; i < 18; i++) {
          const yx = 18 + i;
          const yy = 47 + Math.round(i * 0.35);
          px(ctx, yx, yy, '#6e401e', 3, 2);
          px(ctx, yx, yy, '#b57b47', 2, 1);
        }

        // Storm-tattered Valenhold sailcloth draped diagonally from the fallen spar onto the beach sand (ragged triangular fold — never a flat bar, leaves ribcage 100% visible!)
        for (let r = 0; r < 17; r++) {
          const sy = 42 + r;
          // Follows the collapsed mast slope diagonally down-left, billowing outward across the sand at bottom
          const leftEdge = Math.max(8, Math.round(35 - r * 1.45 + Math.sin(r * 0.55) * 1.6));
          const rightEdge = Math.min(41, Math.round(39 + Math.sin(r * 0.35) * 2 - (r > 12 ? (r - 12) * 3 : 0)));
          const sw = rightEdge - leftEdge;
          if (sw <= 3) continue;
          // Rumpled cloth light-and-shadow diagonal pleats
          const foldDark = (r + Math.floor(leftEdge / 3)) % 5 === 0;
          const baseCloth = foldDark ? '#c4b69b' : r < 4 ? '#f2ead6' : '#e3d8be';
          px(ctx, leftEdge, sy, baseCloth, sw, 1);
          // Faded navy maritime heraldry stripe running across the tattered canvas
          if (r >= 6 && r <= 10 && sw > 8) {
            const stripeX = leftEdge + Math.round(sw * 0.28);
            const stripeW = Math.max(4, Math.round(sw * 0.36));
            px(ctx, stripeX, sy, '#265082', stripeW, 1);
            px(ctx, stripeX + 1, sy, '#3a6da8', Math.max(2, stripeW - 3), 1);
          }
          // Ragged storm-shredded V-tears along the trailing lower sail edge
          if (r >= 13 && sw > 9) {
            px(ctx, leftEdge + Math.round(sw * 0.38), sy, '#d9bf86', 3, 1);
            px(ctx, leftEdge + Math.round(sw * 0.72), sy, '#c7a76c', 2, 1);
          }
        }
        // Frayed broken rigging stay dangling from mast stump toward stern rail
        for (let i = 0; i < 20; i++) {
          px(ctx, 68 + i, 15 + Math.round(i * 0.45 + Math.sin(i * 0.25) * 1.5), '#bfa06b', 1, 1);
        }
      }),
      O
    );

    // Paint seamless coastal sand drifts & wet-sand impact shadow AFTER outline so the buried hull melts straight into the beach (ZERO black ring around sand!)
    const wctx = wreckCanvas.getContext('2d');
    if (wctx) {
      // Soft warm wet-sand shadow hugging the buried keel & stern
      fillPixelEllipse(wctx, 58, 60, 40, 5, 'rgba(116, 90, 50, 0.28)');
      fillPixelEllipse(wctx, 64, 62, 34, 4, 'rgba(116, 90, 50, 0.14)');
      // Sculpted golden coastal sand mounds plowed UP over the buried lower prow & aft keel
      fillPixelEllipse(wctx, 22, 60, 12, 3, '#c7a76c');
      fillPixelEllipse(wctx, 21, 59, 9, 2, '#d9bf86');
      fillPixelEllipse(wctx, 73, 57, 17, 5, '#bfa065');
      fillPixelEllipse(wctx, 72, 56, 13, 3, '#d9bf86');
      // Tangled dark emerald sea kelp & two loose splintered deck planks resting on the sand
      px(wctx, 40, 60, '#2a5e32', 8, 2);
      px(wctx, 42, 59, '#498c44', 4, 2);
      px(wctx, 56, 62, '#6e401e', 9, 2);
      px(wctx, 57, 62, '#a36836', 6, 1);
      px(wctx, 84, 59, '#2a5e32', 6, 2);
      px(wctx, 86, 58, '#498c44', 3, 1);
    }

    props.set('shipwreck_hull', wreckCanvas);
  }

  // 13. Washed-Up Wreckage Debris (44x30 — walkable splintered planks, broken oar & rope on wet sand)
  props.set(
    'wreck_debris',
    makeCanvas(44, 30, (ctx) => {
      // Subtle warm coastal sand shade beneath debris (no muddy grey smudge!)
      fillPixelEllipse(ctx, 23, 22, 15, 4, 'rgba(135, 108, 66, 0.24)');
      // Splintered cedar hull planks scattered diagonally
      for (let i = 0; i < 18; i++) {
        px(ctx, 6 + i, 18 - Math.round(i * 0.25), '#7a4822', 3, 3);
        px(ctx, 6 + i, 18 - Math.round(i * 0.25), '#a66a38', 2, 1);
      }
      // Broken wooden oar lying half-buried in sand
      for (let i = 0; i < 20; i++) {
        px(ctx, 16 + i, 12 + Math.round(i * 0.42), '#945d31', 2, 2);
      }
      px(ctx, 33, 19, '#b57b47', 6, 4);
      px(ctx, 34, 20, '#d49a62', 4, 2);
      // Coiled hemp rope & clump of sea kelp
      px(ctx, 11, 21, '#b89660', 6, 4);
      px(ctx, 12, 22, '#785c36', 4, 2);
      px(ctx, 24, 22, '#2d6a3e', 6, 3);
      px(ctx, 25, 21, '#4ca358', 4, 2);
    })
  );
}
