import type { PropKind } from '@lutik/shared';
import { applyPixelOutline, fillPixelEllipse, makeCanvas, px } from './pixelArt';

const O = '#1c140f';

/**
 * Registers 11 high-craft town & wilderness storytelling props + richer wildflower patches
 * into the SceneryAtlas props map (pixel-locked to Lutik's 32px/tile ground grid).
 */
export function registerStorytellingProps(props: Map<PropKind, HTMLCanvasElement>): void {
  // 1. Wrought-Iron Valenhold Street Lamp (32x52 — tall elegant civic lantern post!)
  props.set(
    'street_lamp',
    applyPixelOutline(
      makeCanvas(32, 52, (ctx) => {
        // Carved stone plinth base
        px(ctx, 11, 44, '#59534c', 10, 6);
        px(ctx, 12, 44, '#8a8278', 5, 3);
        px(ctx, 13, 41, '#3d3936', 6, 4);
        // Tall tapered wrought-iron lamppost shaft
        px(ctx, 15, 16, '#2b2826', 3, 26);
        px(ctx, 15, 17, '#595450', 1, 24);
        // Ornamental wrought-iron collar & curved scroll bracket
        px(ctx, 13, 19, '#3d3835', 7, 2);
        px(ctx, 14, 15, '#3d3835', 5, 2);
        // Hexagonal brass & glass lantern cage glowing warm amber!
        px(ctx, 11, 6, '#3b3532', 11, 10);
        px(ctx, 12, 7, '#f59e0b', 9, 8);
        px(ctx, 13, 8, '#fde047', 7, 6);
        px(ctx, 14, 9, '#fffbeb', 4, 3);
        // Iron mullion bars across glass
        px(ctx, 16, 7, '#292421', 1, 8);
        // Pointed lantern cap & brass finial
        px(ctx, 10, 5, '#2b2826', 13, 2);
        px(ctx, 12, 3, '#47423e', 9, 2);
        px(ctx, 15, 1, '#eab308', 3, 2);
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

  // 4. Town Plaza Bench (42x32 — carved oak & wrought-iron park bench!)
  props.set(
    'town_bench',
    applyPixelOutline(
      makeCanvas(42, 32, (ctx) => {
        // Wrought-iron legs & curved armrests
        px(ctx, 7, 17, '#33302e', 3, 12);
        px(ctx, 32, 17, '#33302e', 3, 12);
        px(ctx, 6, 18, '#544f4b', 4, 2);
        px(ctx, 32, 18, '#544f4b', 4, 2);
        // Backrest slatted oak planks
        px(ctx, 6, 10, '#784824', 30, 4);
        px(ctx, 6, 10, '#a66b3c', 30, 1);
        px(ctx, 6, 15, '#704220', 30, 4);
        px(ctx, 6, 15, '#996034', 30, 1);
        // Seat planks
        px(ctx, 5, 21, '#8c552b', 32, 4);
        px(ctx, 5, 21, '#bd7e48', 32, 1);
        px(ctx, 5, 24, '#593317', 32, 2);
        // Iron rivets
        px(ctx, 8, 12, '#9ca3af', 1, 1);
        px(ctx, 33, 12, '#9ca3af', 1, 1);
        px(ctx, 8, 22, '#9ca3af', 1, 1);
        px(ctx, 33, 22, '#9ca3af', 1, 1);
      }),
      O
    )
  );

  // 5. Iron-Banded Oak Barrel Cluster (34x32 — lively merchant & harbor barrels!)
  props.set(
    'barrel_cluster',
    applyPixelOutline(
      makeCanvas(34, 32, (ctx) => {
        // Back-right tall barrel
        px(ctx, 16, 8, '#6e4220', 13, 18);
        px(ctx, 17, 9, '#945d31', 5, 16);
        fillPixelEllipse(ctx, 22, 9, 6, 3, '#b87d4b');
        px(ctx, 16, 13, '#333840', 13, 2);
        px(ctx, 16, 21, '#333840', 13, 2);
        // Front-left main barrel
        px(ctx, 5, 12, '#7c4b24', 14, 17);
        px(ctx, 6, 13, '#a86b3a', 6, 15);
        fillPixelEllipse(ctx, 12, 13, 7, 3, '#c78c56');
        px(ctx, 5, 17, '#333840', 14, 2);
        px(ctx, 5, 24, '#333840', 14, 2);
        px(ctx, 9, 17, '#94a3b8', 2, 1);
        // Small resting cider keg in front right
        px(ctx, 20, 21, '#5e371a', 9, 8);
        px(ctx, 21, 22, '#855129', 4, 6);
        px(ctx, 20, 24, '#333840', 9, 1);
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

  // 8. Carved Stone Trail Waymarker (32x40 — weathered milepost guiding travelers at crossroads!)
  props.set(
    'waymarker',
    applyPixelOutline(
      makeCanvas(32, 40, (ctx) => {
        // Planted fieldstone collar & mossy ground rocks
        px(ctx, 9, 32, '#5c574f', 14, 5);
        px(ctx, 10, 32, '#857f75', 8, 2);
        // Weathered upright stone stele with carved directional arrow & rune!
        px(ctx, 11, 10, '#78736a', 10, 23);
        px(ctx, 11, 11, '#a6a094', 4, 21);
        px(ctx, 18, 11, '#4f4c45', 3, 21);
        // Tapered cap
        px(ctx, 12, 8, '#a6a094', 8, 3);
        px(ctx, 14, 6, '#c4beb2', 4, 2);
        // Carved glowing trail chevron symbol
        px(ctx, 14, 15, '#3b3732', 4, 2);
        px(ctx, 15, 17, '#3b3732', 2, 5);
        px(ctx, 15, 16, '#fde047', 2, 1);
        // Mossy cap & hugging grass
        px(ctx, 12, 9, '#3d7832', 5, 3);
        px(ctx, 13, 9, '#67b34c', 3, 1);
        px(ctx, 9, 34, '#3d7832', 4, 3);
      }),
      O
    )
  );

  // 9. Mossy Fallen Hollow Log with Forest Mushrooms (46x32 — rich woodland & boar-thicket storytelling!)
  props.set(
    'fallen_log',
    applyPixelOutline(
      makeCanvas(46, 32, (ctx) => {
        // Cylindrical horizontal mossy oak trunk
        px(ctx, 6, 15, '#5e381a', 34, 12);
        px(ctx, 7, 15, '#8a552b', 32, 5);
        px(ctx, 8, 16, '#ab6e3d', 28, 2);
        px(ctx, 6, 23, '#3d220e', 34, 4);
        // Bark ridges & knots
        px(ctx, 14, 19, '#3d220e', 8, 1);
        px(ctx, 26, 21, '#3d220e', 9, 1);
        // Hollow dark cut end on left
        fillPixelEllipse(ctx, 7, 21, 4, 6, '#7a4b25');
        fillPixelEllipse(ctx, 7, 21, 2, 4, '#24140a');
        // Split branch stub on right
        px(ctx, 38, 14, '#704320', 5, 5);
        px(ctx, 39, 14, '#c4905a', 3, 2);
        // Lush emerald moss drape across log top
        px(ctx, 15, 14, '#2c5e25', 14, 4);
        px(ctx, 17, 13, '#529c3f', 10, 3);
        px(ctx, 19, 13, '#78c456', 5, 1);
        // Cute spotted red-cap woodland mushrooms growing off the log!
        px(ctx, 21, 10, '#f5ecd9', 2, 4);
        px(ctx, 19, 8, '#dc2626', 6, 3);
        px(ctx, 20, 8, '#fef3c7', 1, 1);
        px(ctx, 23, 9, '#fef3c7', 1, 1);
        px(ctx, 27, 11, '#f5ecd9', 2, 3);
        px(ctx, 26, 9, '#ea580c', 4, 2);
      }),
      O
    )
  );

  // 10. Adventurer's Canvas Hunter Tent (54x42 — frontier ranger & logging camp vignette!)
  props.set(
    'hunter_tent',
    applyPixelOutline(
      makeCanvas(54, 42, (ctx) => {
        // Grounded canvas A-frame ridge tent pitched on timber poles!
        for (let r = 0; r < 27; r++) {
          const y = 11 + r;
          const left = Math.round(23 - r * 0.72);
          const right = Math.round(35 + r * 0.56);
          const w = right - left;
          // Sunlit tan-ochre left canvas slope + shaded olive-brown right side
          px(ctx, left, y, '#c7b085', w, 1);
          px(ctx, left, y, '#e3d1a8', Math.max(3, Math.round(w * 0.45)), 1);
          px(ctx, Math.round(left + w * 0.62), y, '#967d54', Math.max(3, Math.round(w * 0.38)), 1);
          if (r % 6 === 0 && r > 4) px(ctx, left + 2, y, '#876f48', w - 4, 1);
        }
        // Dark triangular tent doorway flap + cozy rolled crimson bedroll inside!
        for (let r = 0; r < 18; r++) {
          const hw = Math.round(1 + r * 0.48);
          px(ctx, 24 - hw, 20 + r, '#241912', hw * 2, 1);
        }
        px(ctx, 19, 34, '#991b1b', 10, 4);
        px(ctx, 20, 34, '#dc2626', 8, 2);
        // Timber ridgepole & guy-line pegs
        px(ctx, 22, 8, '#5c381c', 4, 5);
        px(ctx, 35, 9, '#5c381c', 3, 4);
        px(ctx, 23, 9, '#7a4b25', 14, 3);
        px(ctx, 2, 36, '#5c381c', 3, 4);
        px(ctx, 49, 36, '#5c381c', 3, 4);
      }),
      O
    )
  );

  // 11. Pondside Lily Pads & Reeds (32x32 — lush ground/shoreline water-edge foliage!)
  props.set(
    'lily_pads',
    makeCanvas(32, 32, (ctx) => {
      // Soft underwater shadow & two notched emerald lily pads with lotus bloom
      fillPixelEllipse(ctx, 11, 18, 6, 4, 'rgba(12, 38, 46, 0.32)');
      fillPixelEllipse(ctx, 11, 17, 5, 3, '#226634');
      fillPixelEllipse(ctx, 10, 16, 4, 2, '#48a84f');
      px(ctx, 14, 17, 'rgba(42, 128, 172, 0.9)', 2, 1); // classic lily notch

      fillPixelEllipse(ctx, 22, 22, 5, 3, 'rgba(12, 38, 46, 0.32)');
      fillPixelEllipse(ctx, 22, 21, 4, 2, '#1f5c30');
      fillPixelEllipse(ctx, 21, 20, 3, 1, '#5ec25c');
      // Pale pink water-lily blossom
      px(ctx, 10, 14, '#f472b6', 3, 2);
      px(ctx, 11, 13, '#fdf2f8', 2, 2);
      px(ctx, 11, 15, '#fde047', 1, 1);

      // Swaying green shoreline cattail reeds in upper-right corner
      px(ctx, 22, 6, '#265c29', 2, 11);
      px(ctx, 25, 8, '#388537', 2, 10);
      px(ctx, 22, 6, '#78421d', 2, 4); // cattail head
      px(ctx, 25, 8, '#78421d', 2, 3);
    })
  );

  // 12. Shipwrecked Sloop Hull — The Dawnrunner (96x62 — unmistakable beached wooden sloop on wet sand!)
  props.set(
    'shipwreck_hull',
    applyPixelOutline(
      makeCanvas(96, 62, (ctx) => {
        // Soft wet sand trough & foaming surf line where the hull plowed ashore (no wheel-like symmetrical rocks!)
        fillPixelEllipse(ctx, 48, 53, 38, 6, 'rgba(138, 114, 72, 0.45)');
        px(ctx, 14, 54, '#bae6fd', 18, 2);
        px(ctx, 46, 55, '#e0f2fe', 24, 2);
        px(ctx, 28, 52, '#2d6a3e', 11, 2); // tangled wet seaweed

        // Curved wooden sloop hull — pointed upturned bow prow on left, raised transom stern on right
        for (let r = 0; r < 23; r++) {
          const y = 30 + r;
          // Sharp tapering ship prow on the left (curving inward toward the keel) + slightly tapered stern on the right
          const bowInset = r < 6 ? Math.round((6 - r) * 1.1) : Math.round((r - 5) * 1.35);
          const sternInset = r < 14 ? 0 : Math.round((r - 13) * 1.4);
          const left = 8 + bowInset;
          const right = 86 - sternInset;
          const w = Math.max(8, right - left);
          const col =
            r < 3 ? '#b87a42' : r < 8 ? '#8f582c' : r < 14 ? '#6e411f' : r < 19 ? '#522f16' : '#3a200f';
          px(ctx, left, y, col, w, 1);
          if (r % 4 === 0 && r > 2) px(ctx, left + 2, y, '#381f0f', Math.max(4, w - 4), 1); // hull planking seams
        }
        // Upturned curved ship bowsprit jutting out front-left
        for (let i = 0; i < 14; i++) {
          px(ctx, 14 - i, 30 - Math.round(i * 0.48), '#7d4a23', 4, 3);
          px(ctx, 14 - i, 30 - Math.round(i * 0.48), '#b87a42', 2, 1);
        }
        // Highlighted gunwale trim & raised stern cabin deck on right
        px(ctx, 13, 29, '#c7894c', 73, 2);
        px(ctx, 64, 22, '#7d4a23', 22, 8);
        px(ctx, 65, 21, '#b87a42', 20, 2);
        px(ctx, 68, 24, '#241811', 14, 4); // stern deck recess
        px(ctx, 72, 25, '#fbbf24', 3, 2); // tiny cabin porthole glint

        // Single jagged dark reef rock jutting up into the mid-hull breach!
        px(ctx, 37, 45, '#475569', 14, 9);
        px(ctx, 39, 41, '#64748b', 10, 8);
        px(ctx, 41, 39, '#94a3b8', 5, 3);
        // Jagged splintered hull breach exposing dark hold & broken oak ribs
        px(ctx, 34, 33, '#1a110b', 17, 13);
        px(ctx, 36, 33, '#9c6030', 2, 11);
        px(ctx, 42, 34, '#875126', 2, 10);
        px(ctx, 47, 34, '#9c6030', 2, 11);
        // Subtle violet lightning scorch along the torn planking (story clue for the violet squall!)
        px(ctx, 32, 37, '#5b21b6', 3, 4);
        px(ctx, 49, 36, '#6d28d9', 3, 3);
        px(ctx, 33, 38, '#c4b5fd', 1, 2);

        // Tall snapped mainmast standing amidships + broken top spar fallen across the bow
        px(ctx, 48, 8, '#6b3e1d', 5, 23);
        px(ctx, 49, 8, '#a66a38', 2, 22);
        px(ctx, 48, 6, '#c7894c', 2, 3); // jagged splintered mast crown
        px(ctx, 51, 7, '#8f582c', 2, 2);
        // Broken upper yardarm leaning down-left from the mast toward the bow
        for (let i = 0; i < 30; i++) {
          const mx = 47 - i;
          const my = 12 + Math.round(i * 0.56);
          px(ctx, mx, my, '#7d4a23', 4, 3);
          px(ctx, mx, my, '#b87a42', 2, 1);
        }

        // Large billowing torn Valenhold sailcloth (cream canvas + royal blue maritime stripe) hanging from mast
        for (let r = 0; r < 24; r++) {
          const sy = 14 + r;
          const sx = 28 - Math.round(r * 0.36) + Math.round(Math.sin(r * 0.35) * 2);
          const sw = 23 - Math.round(r * 0.12);
          px(ctx, sx, sy, r % 7 < 2 ? '#cbd5e1' : '#f5ecd9', Math.max(8, sw), 1);
          if (r >= 6 && r <= 12) {
            px(ctx, sx + 4, sy, '#2563eb', Math.max(5, Math.round(sw * 0.42)), 1);
          }
          if (r >= 18) {
            px(ctx, sx + 9, sy, '#1c140f', 3, 1); // storm-ripped notch at sail hem
          }
        }
        // Draped rope stays connecting snapped mast to stern
        for (let i = 0; i < 24; i++) {
          px(ctx, 53 + i, 12 + Math.round(i * 0.42), '#c7a46c', 1, 1);
        }
        // Warm amber brass stern lantern hanging off the transom
        px(ctx, 85, 22, '#5c381c', 4, 2);
        px(ctx, 86, 24, '#b45309', 4, 5);
        px(ctx, 87, 25, '#fde047', 2, 3);
      }),
      O
    )
  );

  // 13. Washed-Up Wreckage Debris (44x30 — walkable splintered planks, broken oar & rope on wet sand)
  props.set(
    'wreck_debris',
    makeCanvas(44, 30, (ctx) => {
      // Soft wet sand shadow beneath debris
      fillPixelEllipse(ctx, 22, 22, 16, 5, 'rgba(30, 26, 18, 0.24)');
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
