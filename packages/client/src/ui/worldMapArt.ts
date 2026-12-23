import { WORLD_MAP_EDGES, WORLD_MAP_ZONE_MAP } from '@lutik/shared';

const MAP_W = 1000;
const MAP_H = 620;

/**
 * Generates curved cartographer road & sea-crossing paths between connected zones.
 */
function buildCurvedRoadsSvg(discovered: Set<string>): string {
  // Custom slight quadratic bend offsets per edge so roads weave naturally around terrain
  const bendHints: Record<string, number> = {
    'valenhold:ironpeak': -22,
    'valenhold:whisperwood': 14,
    'valenhold:mirrorlake': -16,
    'valenhold:meadows': -14,
    'valenhold:ruins': -16,
    'mirrorlake:starlight_cove': -28,
    'meadows:briarwood_thicket': 16,
    'briarwood_thicket:goblin_outpost': 18,
    'goblin_outpost:sunken_catacombs': 18,
    'sunken_catacombs:ruins': -14,
    'ruins:ashen_citadel': 14,
    'ashen_citadel:sunscorched_dunes': 18,
    'sunscorched_dunes:mirage_canyon': -16,
    'ironpeak:frostpeak_summit': -18,
    'frostpeak_summit:glacier_ridge': -20,
    'glacier_ridge:obsidian_caldera': -18,
    'obsidian_caldera:caldera_core': 14
  };

  return WORLD_MAP_EDGES.map(([aId, bId]) => {
    const a = WORLD_MAP_ZONE_MAP[aId];
    const b = WORLD_MAP_ZONE_MAP[bId];
    if (!a || !b) return '';
    const x1 = a.mapX * (MAP_W / 100);
    const y1 = a.mapY * (MAP_H / 100);
    const x2 = b.mapX * (MAP_W / 100);
    const y2 = b.mapY * (MAP_H / 100);
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len;
    const ny = dx / len;
    const bend = bendHints[`${aId}:${bId}`] ?? bendHints[`${bId}:${aId}`] ?? 12;
    const cx = mx + nx * bend;
    const cy = my + ny * bend;

    const bothDiscovered = discovered.has(aId) && discovered.has(bId);
    const isSeaRoute = aId === 'starlight_cove' || bId === 'starlight_cove';
    const isAlpineRoute =
      aId === 'frostpeak_summit' ||
      bId === 'frostpeak_summit' ||
      aId === 'glacier_ridge' ||
      bId === 'glacier_ridge';
    const isVolcanicRoute = aId === 'obsidian_caldera' || bId === 'obsidian_caldera' || aId === 'caldera_core' || bId === 'caldera_core';

    const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;

    if (isSeaRoute) {
      return `
        <path d="${d}" fill="none" stroke="rgba(12, 29, 44, 0.72)" stroke-width="5" stroke-linecap="round" />
        <path d="${d}" fill="none" stroke="${bothDiscovered ? '#7dd3fc' : 'rgba(125, 211, 252, 0.42)'}" stroke-width="2.4" stroke-dasharray="6 7" stroke-linecap="round" />
      `;
    }

    const roadCore = isVolcanicRoute
      ? bothDiscovered
        ? '#fb923c'
        : 'rgba(251, 146, 60, 0.4)'
      : isAlpineRoute
        ? bothDiscovered
          ? '#bae6fd'
          : 'rgba(186, 230, 253, 0.42)'
        : bothDiscovered
          ? '#e8c987'
          : 'rgba(214, 184, 128, 0.38)';

    return `
      <path d="${d}" fill="none" stroke="rgba(26, 17, 10, 0.68)" stroke-width="${bothDiscovered ? 6.2 : 4.6}" stroke-linecap="round" />
      <path d="${d}" fill="none" stroke="${roadCore}" stroke-width="${bothDiscovered ? 2.7 : 1.9}" stroke-dasharray="${bothDiscovered ? '9 4' : '4 6'}" stroke-linecap="round" />
    `;
  }).join('');
}

/**
 * Renders the full illustrated fantasy continent SVG for the Realm of Lutik:
 * twilight sea + rhumb lines + compass rose + multi-biome continent + mountains, forests,
 * winding rivers, oasis, volcanic lava caldera, region titles, and curved cartographer roads.
 */
export function renderIllustratedWorldMapSvg(discovered: Set<string>): string {
  const roadsSvg = buildCurvedRoadsSvg(discovered);

  return `
    <svg class="worldmap-art-svg" viewBox="0 0 ${MAP_W} ${MAP_H}" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <radialGradient id="wmOceanGrad" cx="46%" cy="50%" r="68%">
          <stop offset="0%" stop-color="#193b54" />
          <stop offset="55%" stop-color="#11293d" />
          <stop offset="100%" stop-color="#091724" />
        </radialGradient>
        <linearGradient id="wmHeartlandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#3c6e3b" />
          <stop offset="50%" stop-color="#4e8344" />
          <stop offset="100%" stop-color="#2f5a33" />
        </linearGradient>
        <linearGradient id="wmAlpineGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#dbeafe" />
          <stop offset="55%" stop-color="#93c5fd" />
          <stop offset="100%" stop-color="#64748b" />
        </linearGradient>
        <radialGradient id="wmVolcanoGrad" cx="72%" cy="46%" r="62%">
          <stop offset="0%" stop-color="#7c2d12" />
          <stop offset="48%" stop-color="#3b1d17" />
          <stop offset="100%" stop-color="#1e1717" />
        </radialGradient>
        <linearGradient id="wmAshenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#473c3c" />
          <stop offset="55%" stop-color="#3a2f35" />
          <stop offset="100%" stop-color="#292128" />
        </linearGradient>
        <linearGradient id="wmDesertGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#d4a04a" />
          <stop offset="55%" stop-color="#b97b32" />
          <stop offset="100%" stop-color="#9a5328" />
        </linearGradient>
        <radialGradient id="wmStarlightGrad" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stop-color="#5b3d8a" />
          <stop offset="65%" stop-color="#312456" />
          <stop offset="100%" stop-color="#1e1b3a" />
        </radialGradient>
        <radialGradient id="wmLavaGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fde047" stop-opacity="0.9" />
          <stop offset="45%" stop-color="#f97316" stop-opacity="0.72" />
          <stop offset="100%" stop-color="#ef4444" stop-opacity="0" />
        </radialGradient>
        <filter id="wmLandShadow" x="-8%" y="-8%" width="116%" height="116%">
          <feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#040b12" flood-opacity="0.72" />
        </filter>
        <clipPath id="wmContinentClip">
          <path d="M 122 108 C 148 48 270 30 398 34 C 495 36 565 36 670 36 C 785 36 912 42 948 112 C 972 162 954 226 922 268 C 948 318 958 408 938 486 C 920 554 845 586 732 588 C 610 590 482 590 364 584 C 282 578 242 544 252 478 C 260 426 266 376 220 364 C 168 352 108 356 96 312 C 86 270 124 234 128 190 C 132 156 106 144 122 108 Z" />
        </clipPath>
      </defs>

      <!-- 1. Deep Fantasy Ocean & Subtle Cartographer Grid -->
      <rect width="${MAP_W}" height="${MAP_H}" fill="url(#wmOceanGrad)" />
      <g opacity="0.13" stroke="#93c5fd" stroke-width="0.9">
        <line x1="0" y1="155" x2="${MAP_W}" y2="155" stroke-dasharray="4 10" />
        <line x1="0" y1="310" x2="${MAP_W}" y2="310" stroke-dasharray="4 10" />
        <line x1="0" y1="465" x2="${MAP_W}" y2="465" stroke-dasharray="4 10" />
        <line x1="250" y1="0" x2="250" y2="${MAP_H}" stroke-dasharray="4 10" />
        <line x1="500" y1="0" x2="500" y2="${MAP_H}" stroke-dasharray="4 10" />
        <line x1="750" y1="0" x2="750" y2="${MAP_H}" stroke-dasharray="4 10" />
      </g>

      <!-- Sea Wave Flourishes & Uncharted Horizon Mist -->
      <g fill="none" stroke="#7dd3fc" stroke-opacity="0.22" stroke-width="1.6" stroke-linecap="round">
        <path d="M 28 118 q 12 -6 24 0 t 24 0" />
        <path d="M 24 236 q 14 -6 28 0 t 28 0" />
        <path d="M 38 386 q 12 -5 24 0 t 24 0" />
        <path d="M 192 558 q 14 -6 28 0 t 28 0" />
        <path d="M 944 268 q 12 -5 24 0 t 24 0" />
      </g>

      <!-- Shallow Coastal Shelf Halo -->
      <path
        d="M 114 104 C 142 40 268 22 398 26 C 498 28 566 28 672 28 C 792 28 920 34 958 108 C 982 162 964 228 932 270 C 958 320 968 412 946 492 C 928 564 850 596 732 598 C 608 600 480 600 360 592 C 274 586 232 548 244 476 C 252 426 258 382 216 372 C 160 360 98 362 86 314 C 76 268 114 230 118 188 C 122 154 98 140 114 104 Z"
        fill="#38bdf8"
        fill-opacity="0.16"
      />

      <!-- Starlight Cove Crescent Island (Southwest Archipelago) -->
      <g filter="url(#wmLandShadow)">
        <path
          d="M 86 446 C 98 410 156 404 188 430 C 204 446 202 486 176 504 C 144 522 92 508 82 478 C 78 466 82 456 86 446 Z"
          fill="url(#wmStarlightGrad)"
          stroke="#c084fc"
          stroke-width="2.2"
          stroke-opacity="0.72"
        />
        <circle cx="136" cy="458" r="24" fill="#c084fc" fill-opacity="0.18" />
        <circle cx="116" cy="436" r="2.2" fill="#fde68a" opacity="0.85" />
        <circle cx="170" cy="442" r="1.8" fill="#e9d5ff" opacity="0.85" />
        <circle cx="152" cy="488" r="2" fill="#7dd3fc" opacity="0.85" />
      </g>

      <!-- 2. Main Continent Base & Clipped Biome Terrains -->
      <g filter="url(#wmLandShadow)">
        <path
          d="M 122 108 C 148 48 270 30 398 34 C 495 36 565 36 670 36 C 785 36 912 42 948 112 C 972 162 954 226 922 268 C 948 318 958 408 938 486 C 920 554 845 586 732 588 C 610 590 482 590 364 584 C 282 578 242 544 252 478 C 260 426 266 376 220 364 C 168 352 108 356 96 312 C 86 270 124 234 128 190 C 132 156 106 144 122 108 Z"
          fill="url(#wmHeartlandGrad)"
        />
      </g>

      <g clip-path="url(#wmContinentClip)">
        <!-- Era 5: Frostpeak Reaches & Glacier Ridge (North-West & North-Center) -->
        <path d="M 80 20 L 580 20 L 560 156 C 470 174 360 148 286 156 C 212 164 146 184 80 164 Z" fill="url(#wmAlpineGrad)" />
        <path d="M 120 148 C 225 138 350 132 552 146 L 548 164 C 360 154 230 164 115 174 Z" fill="#cbd5e1" opacity="0.4" />

        <!-- Era 7: Obsidian Caldera & Caldera Core (North-East Volcanic Peninsula) -->
        <path d="M 556 20 L 980 20 L 980 232 C 885 212 790 222 712 204 C 632 184 574 176 544 148 Z" fill="url(#wmVolcanoGrad)" />
        <ellipse cx="868" cy="108" rx="68" ry="44" fill="url(#wmLavaGlow)" opacity="0.65" />
        <ellipse cx="676" cy="96" rx="52" ry="32" fill="url(#wmLavaGlow)" opacity="0.42" />
        <!-- Glowing Magma Cracks -->
        <g fill="none" stroke="#fb923c" stroke-width="2" stroke-linecap="round" opacity="0.72">
          <path d="M 650 86 L 690 108 L 732 100 L 768 122" />
          <path d="M 830 88 L 868 112 L 912 96" />
          <path d="M 852 124 L 882 152" />
        </g>

        <!-- Ironpeak Rocky Quarry Foothills (West-North) -->
        <path d="M 105 164 C 184 156 268 160 302 202 C 312 238 264 260 206 254 C 148 248 104 236 105 164 Z" fill="#6b5d4f" opacity="0.75" />

        <!-- Era 2: Goblin Frontier & Sunken Catacombs Shadowed Belt (South-East Mid) -->
        <path d="M 498 370 C 618 352 786 352 960 364 L 960 472 C 790 460 630 464 494 468 Z" fill="#3a4437" opacity="0.78" />
        <path d="M 518 386 C 598 370 676 376 720 426 C 686 462 574 464 514 446 Z" fill="#475569" opacity="0.48" />

        <!-- Era 3: Ashen Borderlands (South-Central Ruins & Citadel) -->
        <path d="M 244 374 C 336 364 448 366 518 388 L 512 598 L 244 598 Z" fill="url(#wmAshenGrad)" />
        <path d="M 310 424 L 462 436 L 430 554 L 302 548 Z" fill="#7f1d1d" opacity="0.22" />

        <!-- Era 4: Sunscorched Desert & Mirage Canyon (Far South Cape) -->
        <path d="M 498 468 C 614 452 778 448 960 462 L 960 604 L 484 604 Z" fill="url(#wmDesertGrad)" />
        <!-- Desert Wind Dune Ripples -->
        <g fill="none" stroke="#fde68a" stroke-opacity="0.34" stroke-width="2" stroke-linecap="round">
          <path d="M 538 504 q 42 -16 84 0 t 84 0" />
          <path d="M 564 562 q 48 -14 96 0 t 96 0" />
          <path d="M 756 502 q 38 -12 76 0 t 62 0" />
        </g>
        <!-- Mirage Oasis Pool (Sunscorched Dunes) -->
        <ellipse cx="628" cy="542" rx="34" ry="14" fill="#0ea5e9" opacity="0.78" />
        <ellipse cx="628" cy="541" rx="22" ry="8" fill="#67e8f9" opacity="0.65" />

        <!-- Mirror Bay Inlet & Winding Heartland River + Sunlit Brook -->
        <path
          d="M 86 286 C 138 282 184 294 198 320 C 186 348 144 360 88 352 Z"
          fill="#1b4f72"
          stroke="#7dd3fc"
          stroke-opacity="0.38"
          stroke-width="2"
        />
        <path
          d="M 190 318 C 254 316 292 332 346 318 C 414 300 472 288 532 308 C 584 324 634 318 676 288 C 708 264 720 232 728 212"
          fill="none"
          stroke="#2563eb"
          stroke-opacity="0.58"
          stroke-width="7"
          stroke-linecap="round"
        />
        <path
          d="M 190 318 C 254 316 292 332 346 318 C 414 300 472 288 532 308 C 584 324 634 318 676 288 C 708 264 720 232 728 212"
          fill="none"
          stroke="#7dd3fc"
          stroke-opacity="0.52"
          stroke-width="2.6"
          stroke-linecap="round"
        />

        <!-- 3. Illustrated Cartographer Terrain Details (Mountains, Forests, Mesas, Volcanic Peaks) -->
        <!-- Alpine Mountain Range (Frostpeak & Glacier Ridge) -->
        <g stroke="#1e3a5f" stroke-width="1.4" stroke-linejoin="round">
          <polygon points="154,126 184,72 214,126" fill="#94a3b8" />
          <polygon points="184,72 172,96 184,91 196,96" fill="#f8fafc" />
          <polygon points="262,120 296,60 330,120" fill="#cbd5e1" />
          <polygon points="296,60 282,88 296,82 310,88" fill="#ffffff" />
          <polygon points="366,118 398,66 430,118" fill="#94a3b8" />
          <polygon points="398,66 385,90 398,84 411,90" fill="#f8fafc" />
          <polygon points="484,116 518,62 552,116" fill="#7dd3fc" />
          <polygon points="518,62 505,86 518,80 531,86" fill="#ffffff" />
        </g>

        <!-- Volcanic Basalt Peaks (Obsidian Caldera & Core) -->
        <g stroke="#1c0d0a" stroke-width="1.5" stroke-linejoin="round">
          <polygon points="586,128 618,70 650,128" fill="#44221b" />
          <polygon points="738,128 776,62 814,128" fill="#3a1812" />
          <path d="M 762 82 L 776 62 L 790 82 Q 776 76 762 82 Z" fill="#f97316" />
          <polygon points="894,142 924,84 952,142" fill="#2d130f" />
          <path d="M 913 102 L 924 84 L 935 102 Q 924 96 913 102 Z" fill="#fde047" />
        </g>

        <!-- Forest Canopy Clusters (Whisperwood & Briarwood) -->
        <g fill="#1f4a28" stroke="#122e18" stroke-width="1">
          <!-- Whisperwood Pines -->
          <polygon points="344,186 353,164 362,186" />
          <polygon points="442,184 452,160 462,184" />
          <polygon points="462,196 471,174 480,196" />
          <polygon points="326,204 335,184 344,204" />
          <!-- Briarwood Dense Thicket -->
          <polygon points="756,282 767,256 778,282" />
          <polygon points="776,270 788,242 800,270" />
          <polygon points="878,284 889,258 900,284" />
          <polygon points="888,318 898,294 908,318" />
          <polygon points="764,332 774,308 784,332" />
        </g>

        <!-- Red-Rock Mesas (Mirage Canyon) -->
        <g fill="#9a3412" stroke="#5c1d09" stroke-width="1.3">
          <polygon points="750,536 762,510 798,510 810,536" />
          <polygon points="886,512 896,490 924,490 934,512" />
        </g>
      </g>

      <!-- 4. Crisp Hand-Inked Continent Coastline Border -->
      <path
        d="M 122 108 C 148 48 270 30 398 34 C 495 36 565 36 670 36 C 785 36 912 42 948 112 C 972 162 954 226 922 268 C 948 318 958 408 938 486 C 920 554 845 586 732 588 C 610 590 482 590 364 584 C 282 578 242 544 252 478 C 260 426 266 376 220 364 C 168 352 108 356 96 312 C 86 270 124 234 128 190 C 132 156 106 144 122 108 Z"
        fill="none"
        stroke="#e5be6a"
        stroke-opacity="0.62"
        stroke-width="2.4"
      />

      <!-- 5. Cartographer Region Titles (Nestled Cleanly in Open Space with Crisp Dark Halo) -->
      <g
        class="wm-region-labels"
        text-anchor="middle"
        font-family="Georgia, 'Times New Roman', serif"
        font-weight="700"
        letter-spacing="2.2"
        paint-order="stroke"
        stroke="rgba(6, 12, 20, 0.85)"
        stroke-width="3.2"
        stroke-linejoin="round"
      >
        <text x="330" y="25" font-size="11.5" fill="#e0f2fe" opacity="0.94">FROSTPEAK REACHES • ERA 5</text>
        <text x="774" y="25" font-size="11.5" fill="#fed7aa" opacity="0.94">OBSIDIAN CALDERA • ERA 7</text>
        <text x="632" y="254" font-size="12" fill="#dcfce7" opacity="0.92">HEARTLAND VALLEYS • ERA 1</text>
        <text x="732" y="366" font-size="10.5" fill="#d9f99d" opacity="0.9">FRONTIER &amp; CRYPTS • ERA 2</text>
        <text x="378" y="486" font-size="10.5" fill="#fecaca" opacity="0.9">ASHEN BORDERLANDS • ERA 3</text>
        <text x="736" y="606" font-size="11.5" fill="#fef3c7" opacity="0.94">SUNSCORCHED DESERT • ERA 4</text>
        <text x="150" y="534" font-size="10" fill="#e9d5ff" opacity="0.92">STARLIGHT SEA • ERA 6</text>
      </g>

      <!-- 6. Curved Cartographer Roads & Sea Routes -->
      <g class="wm-roads-layer">
        ${roadsSvg}
      </g>

      <!-- 7. Ornate Compass Rose (Southwest Ocean Corner) -->
      <g transform="translate(58, 558)" opacity="0.82">
        <circle cx="0" cy="0" r="24" fill="rgba(10, 22, 34, 0.56)" stroke="#d4af63" stroke-width="1.4" />
        <circle cx="0" cy="0" r="18" fill="none" stroke="#d4af63" stroke-width="0.8" stroke-dasharray="2 3" />
        <polygon points="0,-22 4.5,-4.5 0,-7 -4.5,-4.5" fill="#fde68a" />
        <polygon points="0,22 4.5,4.5 0,7 -4.5,4.5" fill="#94a3b8" />
        <polygon points="22,0 4.5,4.5 7,0 4.5,-4.5" fill="#d4af63" />
        <polygon points="-22,0 -4.5,4.5 -7,0 -4.5,-4.5" fill="#d4af63" />
        <circle cx="0" cy="0" r="3" fill="#facc15" />
        <text x="0" y="-26" text-anchor="middle" font-size="9" font-weight="800" fill="#fde68a" font-family="Georgia, serif">N</text>
      </g>

      <!-- 8. Decorative Parchment Map Corner Brackets -->
      <g stroke="#d4af63" stroke-opacity="0.48" stroke-width="1.8" fill="none">
        <path d="M 10 26 L 10 10 L 26 10" />
        <path d="M 974 10 L 990 10 L 990 26" />
        <path d="M 10 594 L 10 610 L 26 610" />
        <path d="M 974 610 L 990 610 L 990 594" />
      </g>
    </svg>
  `;
}

/**
 * Returns a bespoke crisp inline SVG landmark emblem for each zone on the World Map
 * so every region looks distinct and immediately recognizable at a glance.
 */
export function getWorldMapLandmarkIconSvg(zoneId: string): string {
  switch (zoneId) {
    case 'valenhold':
      // Golden Castle Keep
      return `<svg viewBox="0 0 20 20" class="wm-pin-svg" aria-hidden="true">
        <path d="M3 17V7h2v2h2V5h2v2h2V5h2v4h2V7h2v10H3z" fill="#facc15" stroke="#451a03" stroke-width="1.2"/>
        <rect x="8.2" y="12" width="3.6" height="5" rx="1.4" fill="#451a03"/>
      </svg>`;
    case 'mirrorlake':
      // Shimmering Lake Waves & Pier
      return `<svg viewBox="0 0 20 20" class="wm-pin-svg" aria-hidden="true">
        <path d="M2 13c2-2 4-2 6 0s4 2 6 0 4-2 4 0" fill="none" stroke="#7dd3fc" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M3 16.5c2-1.5 4-1.5 6 0s4 1.5 6 0" fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M6 10V6h8v4" fill="none" stroke="#fcd34d" stroke-width="1.6"/>
        <line x1="4" y1="7" x2="16" y2="7" stroke="#f59e0b" stroke-width="2"/>
      </svg>`;
    case 'starlight_cove':
      // Glowing Crescent Moon & Stars
      return `<svg viewBox="0 0 20 20" class="wm-pin-svg" aria-hidden="true">
        <path d="M12.5 3.5a6.5 6.5 0 1 0 4 11.5A5.4 5.4 0 0 1 12.5 3.5z" fill="#e9d5ff" stroke="#4c1d95" stroke-width="1.1"/>
        <circle cx="14.5" cy="6.2" r="1.4" fill="#fde047"/>
      </svg>`;
    case 'meadows':
      // Sunlit Meadow Windmill / Wildflower
      return `<svg viewBox="0 0 20 20" class="wm-pin-svg" aria-hidden="true">
        <path d="M7 17l2-9h2l2 9H7z" fill="#fde68a" stroke="#3f2b14" stroke-width="1.1"/>
        <path d="M4 5l12 8M16 5L4 13" stroke="#86efac" stroke-width="2" stroke-linecap="round"/>
        <circle cx="10" cy="9" r="1.8" fill="#f59e0b"/>
      </svg>`;
    case 'whisperwood':
      // Twin Lush Pines
      return `<svg viewBox="0 0 20 20" class="wm-pin-svg" aria-hidden="true">
        <polygon points="7,4 2.8,13 11.2,13" fill="#4ade80" stroke="#14532d" stroke-width="1.1"/>
        <polygon points="13.5,6 9.8,14 17.2,14" fill="#22c55e" stroke="#14532d" stroke-width="1.1"/>
        <rect x="6" y="13" width="2" height="4" fill="#92400e"/>
        <rect x="12.6" y="14" width="1.8" height="3" fill="#92400e"/>
      </svg>`;
    case 'briarwood_thicket':
      // Dark Thorny Ancient Oak
      return `<svg viewBox="0 0 20 20" class="wm-pin-svg" aria-hidden="true">
        <circle cx="10" cy="7.5" r="5" fill="#16a34a" stroke="#052e16" stroke-width="1.2"/>
        <circle cx="6.5" cy="9.5" r="3" fill="#22c55e"/>
        <circle cx="13.5" cy="9.5" r="3" fill="#15803d"/>
        <path d="M9 11v6h2v-6z" fill="#78350f"/>
      </svg>`;
    case 'ironpeak':
      // Pickaxe & Quarry Crag
      return `<svg viewBox="0 0 20 20" class="wm-pin-svg" aria-hidden="true">
        <path d="M4 6c4-3 8-3 12 0" fill="none" stroke="#fdba74" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="10" y1="5" x2="10" y2="17" stroke="#b45309" stroke-width="2.4" stroke-linecap="round"/>
      </svg>`;
    case 'goblin_outpost':
      // Palisade Tent / Crossed Blades
      return `<svg viewBox="0 0 20 20" class="wm-pin-svg" aria-hidden="true">
        <polygon points="10,3 3,16 17,16" fill="#a3e635" stroke="#1a2e05" stroke-width="1.2"/>
        <polygon points="10,10 7.6,16 12.4,16" fill="#365314"/>
      </svg>`;
    case 'sunken_catacombs':
      // Ancient Crypt Skull
      return `<svg viewBox="0 0 20 20" class="wm-pin-svg" aria-hidden="true">
        <path d="M5 10a5 5 0 0 1 10 0c0 2-1 3.3-2 4v2H7v-2c-1-.7-2-2-2-4z" fill="#e2e8f0" stroke="#1e293b" stroke-width="1.2"/>
        <circle cx="8" cy="10" r="1.2" fill="#0f172a"/>
        <circle cx="12" cy="10" r="1.2" fill="#0f172a"/>
      </svg>`;
    case 'ruins':
      // Broken Ruin Pillars & Ember
      return `<svg viewBox="0 0 20 20" class="wm-pin-svg" aria-hidden="true">
        <rect x="4" y="6" width="3.5" height="11" fill="#fca5a5" stroke="#450a0a" stroke-width="1.1"/>
        <path d="M12 9l3.5-2v10H12V9z" fill="#f87171" stroke="#450a0a" stroke-width="1.1"/>
        <line x1="2.5" y1="17" x2="17.5" y2="17" stroke="#991b1b" stroke-width="1.6"/>
      </svg>`;
    case 'ashen_citadel':
      // Spiked Dark Keep
      return `<svg viewBox="0 0 20 20" class="wm-pin-svg" aria-hidden="true">
        <path d="M4 17V6l2.5-3L9 6v3h2V6l2.5-3L16 6v11H4z" fill="#c084fc" stroke="#2e1065" stroke-width="1.2"/>
        <rect x="8.5" y="12.5" width="3" height="4.5" fill="#2e1065"/>
      </svg>`;
    case 'sunscorched_dunes':
      // Golden Pyramid & Sun
      return `<svg viewBox="0 0 20 20" class="wm-pin-svg" aria-hidden="true">
        <circle cx="14.5" cy="5.5" r="2.2" fill="#fde047"/>
        <polygon points="9.5,5.5 2.5,16.5 16.5,16.5" fill="#f59e0b" stroke="#451a03" stroke-width="1.2"/>
        <polygon points="9.5,5.5 16.5,16.5 11.2,16.5" fill="#d97706"/>
      </svg>`;
    case 'mirage_canyon':
      // Red-Rock Canyon Mesas
      return `<svg viewBox="0 0 20 20" class="wm-pin-svg" aria-hidden="true">
        <polygon points="2,16 5,7 9,7 11,16" fill="#fbbf24" stroke="#78350f" stroke-width="1.1"/>
        <polygon points="9,16 12,9 16,9 18,16" fill="#ea580c" stroke="#431407" stroke-width="1.1"/>
      </svg>`;
    case 'frostpeak_summit':
      // Snow-Capped Mountain Peak
      return `<svg viewBox="0 0 20 20" class="wm-pin-svg" aria-hidden="true">
        <polygon points="10,3 2.5,16.5 17.5,16.5" fill="#7dd3fc" stroke="#0c4a6e" stroke-width="1.2"/>
        <polygon points="10,3 6.8,9 10,7.5 13.2,9" fill="#ffffff"/>
      </svg>`;
    case 'glacier_ridge':
      // Ice Crystal Spire
      return `<svg viewBox="0 0 20 20" class="wm-pin-svg" aria-hidden="true">
        <polygon points="10,2 15,10 10,18 5,10" fill="#38bdf8" stroke="#082f49" stroke-width="1.2"/>
        <polygon points="10,4.5 12.6,10 10,15.5 7.4,10" fill="#e0f2fe"/>
      </svg>`;
    case 'obsidian_caldera':
      // Volcanic Rim Crater
      return `<svg viewBox="0 0 20 20" class="wm-pin-svg" aria-hidden="true">
        <polygon points="2.5,16.5 6.5,7 13.5,7 17.5,16.5" fill="#f97316" stroke="#431407" stroke-width="1.2"/>
        <path d="M7.5 7c1-2.5 4-2.5 5 0" fill="#fde047"/>
      </svg>`;
    case 'caldera_core':
      // Erupting Sovereign Flame
      return `<svg viewBox="0 0 20 20" class="wm-pin-svg" aria-hidden="true">
        <path d="M10 2.5c3 3.5 5 6.2 5 9.3a5 5 0 0 1-10 0c0-3.1 2-5.8 5-9.3z" fill="#ef4444" stroke="#450a0a" stroke-width="1.2"/>
        <path d="M10 8c1.6 1.8 2.4 3.2 2.4 4.7a2.4 2.4 0 0 1-4.8 0c0-1.5.8-2.9 2.4-4.7z" fill="#fde047"/>
      </svg>`;
    default:
      return `<svg viewBox="0 0 20 20" class="wm-pin-svg" aria-hidden="true"><circle cx="10" cy="10" r="6" fill="#facc15"/></svg>`;
  }
}
