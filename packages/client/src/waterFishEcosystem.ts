import { FISHING_SPOT_TIERS, type ZoneMapData } from '@lutik/shared';
import { getFishSpeciesProfile, type FishSpeciesVisualProfile } from './fishingAnimation';

export interface AmbientWaterFish {
  id: number;
  bodyId: number;
  schoolId: number;
  speciesId: string;
  profile: FishSpeciesVisualProfile;
  /** World tile coordinates (floating point). */
  x: number;
  y: number;
  /** Preferred home anchor near a spot where this species lives. */
  homeX: number;
  homeY: number;
  /** Heading angle in radians. */
  heading: number;
  /** Current normalized speed multiplier (0.35 glide .. 1.9 dart). */
  speedMult: number;
  /** Animation phase offset for organic tail wagging. */
  tailPhase: number;
  /** Per-fish subtle size variation (0.88..1.14). */
  sizeScale: number;
  /** Underwater depth factor (0 = near surface & vivid, 1 = slightly deeper & softer). */
  depth: number;
  /** Next time (ms) this fish picks a burst/glide cadence tweak. */
  nextPaceChangeAt: number;
  /** Timestamp (ms) when a surface shimmer ripple was last emitted. */
  rippleUntil: number;
}

export interface AmbientFishSchool {
  schoolId: number;
  bodyId: number;
  speciesId: string;
  homeX: number;
  homeY: number;
  /** Drifting school waypoint target inside the body of water. */
  targetX: number;
  targetY: number;
  nextRetargetAt: number;
  /** Allowed water tiles belonging to this connected body of water (sampled for waypoints). */
  waterTiles: Array<{ x: number; y: number }>;
}

export interface WaterBodySummary {
  bodyId: number;
  waterTileCount: number;
  spotIds: string[];
  speciesIds: string[];
}

export interface WaterFishEcosystem {
  zoneId: string;
  bodies: WaterBodySummary[];
  schools: AmbientFishSchool[];
  fish: AmbientWaterFish[];
}

export interface WaterFishDisturbance {
  x: number;
  y: number;
  mode: 'attract' | 'scatter';
}

function hashSeed(text: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h || 1;
}

function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function isFishNavigableTile(map: ZoneMapData, gx: number, gy: number): boolean {
  if (gx < 0 || gy < 0 || gx >= map.width || gy >= map.height) return false;
  const t = map.tiles[gy]?.[gx];
  return t === 'water' || t === 'bridge';
}

function isOpenWaterTile(map: ZoneMapData, gx: number, gy: number): boolean {
  if (gx < 0 || gy < 0 || gx >= map.width || gy >= map.height) return false;
  return map.tiles[gy]?.[gx] === 'water';
}

/**
 * Inspects a zone map's water tiles and fishing spots to populate every connected body of water
 * with bustling, species-accurate schools of every fish that lives in that body of water!
 * - Single-species / single-spot ponds show ONLY the exact fish in that pond.
 * - Multi-spot lakes with multiple levels & species (e.g. Mirrorlake Shores) show lively schools
 *   of ALL species present across every fishing spot in that lake, anchored near their home spots.
 */
export function buildZoneWaterFishEcosystem(map: ZoneMapData): WaterFishEcosystem {
  const w = map.width;
  const h = map.height;
  const visited = new Uint8Array(w * h);
  const bodies: WaterBodySummary[] = [];
  const schools: AmbientFishSchool[] = [];
  const fish: AmbientWaterFish[] = [];
  const rng = makeRng(hashSeed(`water_eco:${map.id}`));

  const fishingSpots = (map.resourceNodes ?? []).filter((n) => n.kind === 'fishing_spot');
  if (fishingSpots.length === 0) {
    return { zoneId: map.id, bodies, schools, fish };
  }

  let nextBodyId = 1;
  let nextSchoolId = 1;
  let nextFishId = 1;

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1]
  ];

  for (let sy = 0; sy < h; sy++) {
    for (let sx = 0; sx < w; sx++) {
      if (map.tiles[sy]?.[sx] !== 'water') continue;
      const startIdx = sy * w + sx;
      if (visited[startIdx]) continue;

      // Flood-fill connected body of water (bridging cleanly underneath wooden piers!)
      const queue: Array<[number, number]> = [[sx, sy]];
      visited[startIdx] = 1;
      const waterTiles: Array<{ x: number; y: number }> = [];
      let head = 0;
      while (head < queue.length) {
        const [cx, cy] = queue[head++];
        if (map.tiles[cy]?.[cx] === 'water') {
          waterTiles.push({ x: cx, y: cy });
        }
        for (const [dx, dy] of dirs) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const nIdx = ny * w + nx;
          if (visited[nIdx]) continue;
          const nt = map.tiles[ny]?.[nx];
          if (nt === 'water' || nt === 'bridge') {
            visited[nIdx] = 1;
            queue.push([nx, ny]);
          }
        }
      }

      if (waterTiles.length === 0) continue;

      // Find all fishing spots touching or inside this body of water
      const touchingSpots = fishingSpots.filter((spot) =>
        waterTiles.some((t) => Math.hypot(t.x - spot.x, t.y - spot.y) <= 2.3)
      );
      if (touchingSpots.length === 0) continue;

      // Map each distinct species in this water body to the spot coordinates where it lives
      const speciesAnchors = new Map<string, Array<{ x: number; y: number; weight: number }>>();
      for (const spot of touchingSpots) {
        const tier = FISHING_SPOT_TIERS[spot.tierId] ?? FISHING_SPOT_TIERS.shallow_fish;
        for (const c of tier.catches) {
          const list = speciesAnchors.get(c.templateId) ?? [];
          list.push({ x: spot.x + 0.5, y: spot.y + 0.5, weight: c.weight });
          speciesAnchors.set(c.templateId, list);
        }
      }

      const speciesIds = Array.from(speciesAnchors.keys());
      if (speciesIds.length === 0) continue;

      const bodyId = nextBodyId++;
      bodies.push({
        bodyId,
        waterTileCount: waterTiles.length,
        spotIds: touchingSpots.map((s) => s.id),
        speciesIds
      });

      // Scale school density naturally with water area so small ponds feel cozy and big lakes bustle!
      const isLargeLake = waterTiles.length >= 65;
      const isMediumPond = waterTiles.length >= 22;

      const findNearestWaterTile = (ax: number, ay: number, maxRadius: number): { x: number; y: number } => {
        const near = waterTiles.filter((t) => Math.hypot(t.x + 0.5 - ax, t.y + 0.5 - ay) <= maxRadius);
        if (near.length > 0) {
          return near[Math.floor(rng() * near.length)];
        }
        let best = waterTiles[0];
        let bestDist = Infinity;
        for (const t of waterTiles) {
          const d = Math.hypot(t.x + 0.5 - ax, t.y + 0.5 - ay);
          if (d < bestDist) {
            bestDist = d;
            best = t;
          }
        }
        return best;
      };

      for (const speciesId of speciesIds) {
        const profile = getFishSpeciesProfile(speciesId);
        const anchors = speciesAnchors.get(speciesId)!;
        const [minPerSchool, maxPerSchool] = profile.schoolSize;

        // Large lakes spawn 2 schools for common/multiple-spot species and 1-2 for rare deep species
        const desiredSchools = isLargeLake
          ? anchors.length >= 2
            ? 2
            : maxPerSchool <= 2
              ? 2
              : 1
          : isMediumPond
            ? 1
            : 1;

        for (let sc = 0; sc < desiredSchools; sc++) {
          const anchor = anchors[sc % anchors.length];
          const spawnTile = findNearestWaterTile(anchor.x, anchor.y, isLargeLake ? 4.2 : 2.6);
          const homeX = spawnTile.x + 0.5;
          const homeY = spawnTile.y + 0.5;
          const targetTile = findNearestWaterTile(homeX, homeY, isLargeLake ? 5.2 : 3.0);

          const schoolId = nextSchoolId++;
          schools.push({
            schoolId,
            bodyId,
            speciesId,
            homeX,
            homeY,
            targetX: targetTile.x + 0.5,
            targetY: targetTile.y + 0.5,
            nextRetargetAt: 1500 + rng() * 3500,
            waterTiles
          });

          const rawCount = minPerSchool + Math.floor(rng() * (maxPerSchool - minPerSchool + 1));
          const count = isMediumPond ? rawCount : Math.max(1, Math.min(rawCount, 3));
          const baseHeading = rng() * Math.PI * 2;

          for (let f = 0; f < count; f++) {
            // Cluster schoolmates tightly on valid open water near their school home
            const angle = baseHeading + (f - count / 2) * 0.7 + (rng() - 0.5) * 0.6;
            const spread = 0.25 + rng() * 0.7;
            let fx = homeX + Math.cos(angle) * spread;
            let fy = homeY + Math.sin(angle) * spread;
            if (!isOpenWaterTile(map, Math.floor(fx), Math.floor(fy))) {
              fx = spawnTile.x + 0.25 + rng() * 0.5;
              fy = spawnTile.y + 0.25 + rng() * 0.5;
            }
            fish.push({
              id: nextFishId++,
              bodyId,
              schoolId,
              speciesId,
              profile,
              x: fx,
              y: fy,
              homeX,
              homeY,
              heading: baseHeading + (rng() - 0.5) * 0.45,
              speedMult: 0.75 + rng() * 0.45,
              tailPhase: rng() * Math.PI * 2,
              sizeScale: 0.88 + rng() * 0.26,
              depth: 0.15 + rng() * 0.55,
              nextPaceChangeAt: 900 + rng() * 2400,
              rippleUntil: 0
            });
          }
        }
      }
    }
  }

  return { zoneId: map.id, bodies, schools, fish };
}

function normalizeAngleDiff(diff: number): number {
  let a = diff;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Advances all ambient swimming schools smoothly inside valid water tiles,
 * keeping schoolmates cohesive, steering cleanly away from shore, and reacting
 * to the player's floating bait or splash impacts.
 */
export function stepWaterFishEcosystem(
  eco: WaterFishEcosystem,
  map: ZoneMapData,
  dtSec: number,
  nowMs: number,
  disturbance?: WaterFishDisturbance | null
): void {
  if (eco.fish.length === 0) return;
  const clampedDt = Math.min(0.06, Math.max(0.004, dtSec));

  // 1. Update drifting waypoints for each school (stays inside its connected body of water!)
  const schoolById = new Map<number, AmbientFishSchool>();
  for (const s of eco.schools) {
    schoolById.set(s.schoolId, s);
    if (nowMs >= s.nextRetargetAt) {
      // Pick a nearby open water tile within ~4.8 tiles of home so species patrol their habitat organically
      let picked = s.waterTiles[Math.floor(Math.random() * s.waterTiles.length)];
      for (let tries = 0; tries < 6; tries++) {
        const cand = s.waterTiles[Math.floor(Math.random() * s.waterTiles.length)];
        if (Math.hypot(cand.x + 0.5 - s.homeX, cand.y + 0.5 - s.homeY) <= 5.2) {
          picked = cand;
          break;
        }
      }
      if (picked) {
        s.targetX = picked.x + 0.25 + Math.random() * 0.5;
        s.targetY = picked.y + 0.25 + Math.random() * 0.5;
      }
      s.nextRetargetAt = nowMs + 2800 + Math.random() * 4200;
    }
  }

  // 2. Steer and move every swimming fish
  for (const f of eco.fish) {
    const school = schoolById.get(f.schoolId);
    if (!school) continue;

    // Organic burst-and-glide rhythm
    if (nowMs >= f.nextPaceChangeAt) {
      const r = Math.random();
      f.speedMult = r < 0.24 ? 1.55 : r < 0.62 ? 0.52 : 0.95;
      f.nextPaceChangeAt = nowMs + 950 + Math.random() * 2100;
      if (f.speedMult > 1.3 && f.depth < 0.45) {
        f.rippleUntil = nowMs + 680;
      }
    }

    // Desired swim target: school waypoint + personal gentle offset so schoolmates fan out naturally
    let desiredX = school.targetX + Math.cos(f.id * 1.9 + nowMs / 2400) * 0.55;
    let desiredY = school.targetY + Math.sin(f.id * 2.3 + nowMs / 2200) * 0.55;
    let extraSpeed = 1;

    // React to active player fishing cast / bait / spear splash!
    if (disturbance) {
      const distToCast = Math.hypot(f.x - disturbance.x, f.y - disturbance.y);
      if (disturbance.mode === 'scatter' && distToCast < 2.6 && distToCast > 0.05) {
        desiredX = f.x + ((f.x - disturbance.x) / distToCast) * 2.4;
        desiredY = f.y + ((f.y - disturbance.y) / distToCast) * 2.4;
        extraSpeed = 2.05;
        f.rippleUntil = nowMs + 500;
      } else if (disturbance.mode === 'attract' && distToCast < 3.2 && distToCast > 0.45 && f.id % 3 === 0) {
        desiredX = disturbance.x + Math.cos(nowMs / 750 + f.id) * 0.5;
        desiredY = disturbance.y + Math.sin(nowMs / 750 + f.id) * 0.5;
        extraSpeed = 1.15;
      }
    }

    const desiredAngle = Math.atan2(desiredY - f.y, desiredX - f.x);
    const turnDelta = normalizeAngleDiff(desiredAngle - f.heading);
    const maxTurn = (2.4 + f.speedMult * 0.9) * clampedDt;
    f.heading += Math.max(-maxTurn, Math.min(maxTurn, turnDelta));

    const moveDist = f.profile.swimSpeed * f.speedMult * extraSpeed * clampedDt;
    const nextX = f.x + Math.cos(f.heading) * moveDist;
    const nextY = f.y + Math.sin(f.heading) * moveDist;

    // Keep strictly inside navigable water/under-bridge tiles (never onto land!)
    const lookX = f.x + Math.cos(f.heading) * (moveDist + 0.24);
    const lookY = f.y + Math.sin(f.heading) * (moveDist + 0.24);
    if (isFishNavigableTile(map, Math.floor(nextX), Math.floor(nextY)) && isFishNavigableTile(map, Math.floor(lookX), Math.floor(lookY))) {
      f.x = nextX;
      f.y = nextY;
    } else {
      // Smoothly pivot back toward open water home instead of bumping shore
      const backAngle = Math.atan2(school.homeY - f.y, school.homeX - f.x);
      f.heading += normalizeAngleDiff(backAngle - f.heading) * Math.min(1, clampedDt * 7.5);
    }

    f.tailPhase += clampedDt * (5.2 + f.speedMult * 6.5);
  }
}

/**
 * Renders crisp, species-recognizable pixel-art swimming fish underneath the water surface,
 * hiding seamlessly whenever a fish glides beneath a wooden bridge/pier plank!
 */
export function drawWaterFishEcosystem(
  ctx: CanvasRenderingContext2D,
  eco: WaterFishEcosystem,
  map: ZoneMapData,
  ts: number,
  nowMs: number,
  viewMinX: number,
  viewMaxX: number,
  viewMinY: number,
  viewMaxY: number
): void {
  if (eco.fish.length === 0) return;
  const scale = ts / 48;

  ctx.save();
  for (const f of eco.fish) {
    // Only draw on visible open 'water' tiles (so fish vanish naturally when passing UNDER piers/bridges!)
    const gx = Math.floor(f.x);
    const gy = Math.floor(f.y);
    if (!isOpenWaterTile(map, gx, gy)) continue;

    const sx = f.x * ts;
    const sy = f.y * ts;
    if (sx < viewMinX - ts || sx > viewMaxX + ts || sy < viewMinY - ts || sy > viewMaxY + ts) {
      continue;
    }

    const p = f.profile;
    const len = Math.max(7, p.lengthPx * f.sizeScale * scale);
    const wid = Math.max(3, p.widthPx * f.sizeScale * scale);
    const wag = Math.sin(f.tailPhase) * (0.28 + Math.min(0.45, f.speedMult * 0.22));
    const visAlpha = Math.max(0.56, Math.min(0.86, 0.84 - f.depth * 0.32));

    // Surface dart shimmer ripple ring
    if (nowMs < f.rippleUntil) {
      const rp = 1 - (f.rippleUntil - nowMs) / 680;
      ctx.globalAlpha = Math.max(0, (1 - rp) * 0.48);
      ctx.strokeStyle = p.splashColor;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(sx, sy, (4 + rp * 11) * scale, (2 + rp * 5.5) * scale, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(sx, sy);

    // 1. Soft underwater depth shadow slightly offset beneath the fish
    ctx.save();
    ctx.translate(2 * scale, (3 + f.depth * 2.5) * scale);
    ctx.rotate(f.heading);
    ctx.globalAlpha = 0.26;
    ctx.fillStyle = '#071c33';
    ctx.beginPath();
    ctx.ellipse(0, 0, len * 0.52, wid * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. Species-colored animated pixel-art fish body & wiggling tail!
    ctx.rotate(f.heading);
    ctx.globalAlpha = visAlpha;

    // Swishing tail fin behind body
    const tailX = -len * 0.46;
    const tailWagY = Math.sin(f.tailPhase) * wid * 0.58;
    const tailLen = len * (p.pattern === 'gold_shimmer' || p.pattern === 'koi_calico' ? 0.46 : 0.34);
    ctx.fillStyle = p.finColor;
    ctx.beginPath();
    ctx.moveTo(tailX + 1, 0);
    ctx.lineTo(tailX - tailLen, tailWagY - wid * 0.52);
    ctx.lineTo(tailX - tailLen * 0.65, tailWagY);
    ctx.lineTo(tailX - tailLen, tailWagY + wid * 0.52);
    ctx.closePath();
    ctx.fill();

    // Fluttering side pectoral fins
    const finFlutter = Math.cos(f.tailPhase * 0.85) * 0.22;
    ctx.fillStyle = p.finColor;
    ctx.beginPath();
    ctx.ellipse(len * 0.08, -wid * 0.56, len * 0.16, wid * 0.24, -0.45 + finFlutter, 0, Math.PI * 2);
    ctx.ellipse(len * 0.08, wid * 0.56, len * 0.16, wid * 0.24, 0.45 - finFlutter, 0, Math.PI * 2);
    ctx.fill();

    // Subtle dark pixel outline around torso for crisp retro readability over blue water
    ctx.fillStyle = 'rgba(10, 24, 42, 0.62)';
    ctx.beginPath();
    ctx.ellipse(0, wag * 0.6, len * 0.5 + 1, wid * 0.52 + 1, 0, 0, Math.PI * 2);
    ctx.fill();

    // Main species torso
    ctx.fillStyle = p.bodyColor;
    ctx.beginPath();
    ctx.ellipse(0, wag * 0.6, len * 0.5, wid * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Species-specific unmistakable markings!
    if (p.pattern === 'bars') {
      // Silver Perch vertical dark bars
      ctx.fillStyle = p.accentColor;
      ctx.fillRect(Math.round(-len * 0.16), Math.round(-wid * 0.42), Math.max(1.5, scale * 1.4), Math.round(wid * 0.84));
      ctx.fillRect(Math.round(len * 0.05), Math.round(-wid * 0.44), Math.max(1.5, scale * 1.4), Math.round(wid * 0.88));
    } else if (p.pattern === 'speckles') {
      // Brook Trout coral side stripe + dark speckles
      ctx.fillStyle = p.accentColor;
      ctx.fillRect(Math.round(-len * 0.28), Math.round(-scale * 0.6), Math.round(len * 0.56), Math.max(1.5, scale * 1.3));
      ctx.fillStyle = '#0f3d3e';
      ctx.fillRect(Math.round(-len * 0.12), Math.round(-wid * 0.26), Math.max(1.2, scale), Math.max(1.2, scale));
      ctx.fillRect(Math.round(len * 0.12), Math.round(wid * 0.12), Math.max(1.2, scale), Math.max(1.2, scale));
    } else if (p.pattern === 'ridge') {
      // River Bass darker olive dorsal stripe
      ctx.fillStyle = p.accentColor;
      ctx.fillRect(Math.round(-len * 0.3), Math.round(-scale * 0.9), Math.round(len * 0.62), Math.max(1.8, scale * 1.8));
    } else if (p.pattern === 'gold_shimmer') {
      // Golden Carp luminous golden back shimmer!
      ctx.fillStyle = p.bellyColor;
      ctx.fillRect(Math.round(-len * 0.22), Math.round(-wid * 0.22), Math.round(len * 0.48), Math.max(2, scale * 2));
      if (Math.sin(nowMs / 280 + f.id) > 0.35) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(len * 0.08), Math.round(-wid * 0.18), Math.max(2, scale * 2), Math.max(1.5, scale * 1.5));
      }
    } else if (p.pattern === 'pike_stripe') {
      // Moonfin Pike glowing violet lunar dorsal streak
      ctx.fillStyle = p.accentColor;
      ctx.fillRect(Math.round(-len * 0.34), Math.round(-scale * 0.7), Math.round(len * 0.68), Math.max(1.5, scale * 1.4));
    } else if (p.pattern === 'starlight') {
      // Starlight Salmon radiant cyan + starlight glint motes
      ctx.fillStyle = p.bellyColor;
      ctx.fillRect(Math.round(-len * 0.26), Math.round(-scale * 0.7), Math.round(len * 0.58), Math.max(1.5, scale * 1.5));
      ctx.fillStyle = p.accentColor;
      const glintX = Math.round((-0.25 + ((nowMs / 450 + f.id * 0.2) % 0.6)) * len);
      ctx.fillRect(glintX, Math.round(-scale * 0.8), Math.max(2, scale * 1.8), Math.max(2, scale * 1.8));
    } else if (p.pattern === 'koi_calico') {
      // Oasis Koi vivid crimson & gold calico spots over snow white
      ctx.fillStyle = p.accentColor;
      ctx.fillRect(Math.round(-len * 0.16), Math.round(-wid * 0.35), Math.round(len * 0.26), Math.round(wid * 0.56));
      ctx.fillStyle = p.finColor;
      ctx.fillRect(Math.round(len * 0.12), Math.round(-wid * 0.22), Math.round(len * 0.2), Math.round(wid * 0.48));
    } else if (p.pattern === 'magma') {
      // Volcanic Cinderfish glowing ember cracks along obsidian scales
      ctx.fillStyle = p.finColor;
      ctx.fillRect(Math.round(-len * 0.26), Math.round(-scale * 0.7), Math.round(len * 0.52), Math.max(1.8, scale * 1.6));
      ctx.fillStyle = p.accentColor;
      ctx.fillRect(Math.round(len * 0.02), Math.round(-scale * 0.5), Math.round(len * 0.22), Math.max(1.2, scale * 1.1));
    }

    // Bright dorsal highlight & dark eye near nose
    ctx.fillStyle = p.bellyColor;
    ctx.globalAlpha = visAlpha * 0.65;
    ctx.fillRect(Math.round(len * 0.12), Math.round(-wid * 0.22), Math.max(2, Math.round(len * 0.18)), Math.max(1, Math.round(scale)));
    ctx.globalAlpha = visAlpha;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(Math.round(len * 0.32), Math.round(-wid * 0.22), Math.max(1.4, scale * 1.2), Math.max(1.4, scale * 1.2));

    ctx.restore();
  }
  ctx.restore();
}
