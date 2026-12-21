import { describe, expect, it } from 'vitest';
import { getPoseMetrics } from '../characterSprites';

describe('Knight melee swings, directional abilities, and back-sheath pose metrics', () => {
  it('sweeps forehand (swipe_l) cleanly from high rear coil through level mid-arc to low follow-through', () => {
    const w = getPoseMetrics('windup_fore', 0, true);
    const m = getPoseMetrics('slash_mid_fore', 0, true);
    const f = getPoseMetrics('slash_fore', 0, true);
    expect(w.weaponAngleDeg).toBeLessThan(-110);
    expect(m.weaponAngleDeg).toBeGreaterThan(-25);
    expect(m.weaponAngleDeg).toBeLessThan(15);
    expect(f.weaponAngleDeg).toBeGreaterThan(30);
  });

  it('sweeps backhand (swipe_r) cleanly from low front-hip coil upward without backward awkward angle', () => {
    const w = getPoseMetrics('windup_back', 0, true);
    const m = getPoseMetrics('slash_mid_back', 0, true);
    const f = getPoseMetrics('slash_back', 0, true);
    // Front-hip low coil (45..95 deg) rather than awkward >120 deg backward angle
    expect(w.weaponAngleDeg).toBeGreaterThanOrEqual(45);
    expect(w.weaponAngleDeg).toBeLessThanOrEqual(95);
    expect(m.weaponAngleDeg).toBeLessThan(w.weaponAngleDeg - 45);
    expect(f.weaponAngleDeg).toBeLessThan(-40);
  });

  it('keeps poke level on aim axis with distinct coil-to-lunge horizontal displacement', () => {
    const coil = getPoseMetrics('poke_coil', 0, true);
    const thrust = getPoseMetrics('poke_thrust', 0, true);
    expect(coil.weaponAngleDeg).toBe(0);
    expect(thrust.weaponAngleDeg).toBe(0);
    expect(thrust.isDeepPoke).toBe(true);
    expect(thrust.shiftX - coil.shiftX).toBeGreaterThanOrEqual(8);
  });

  it('gives Aegis Strike a full visible sword swing arc across East, South, and North aims', () => {
    for (const aimDeg of [0, 90, -90]) {
      const draw = getPoseMetrics('aegis_draw', aimDeg, true);
      const mid = getPoseMetrics('slash_mid_fore', aimDeg, true);
      const rel = getPoseMetrics('aegis_release', aimDeg, true);
      expect(draw.weaponAngleDeg).toBeLessThan(mid.weaponAngleDeg - 35);
      expect(rel.weaponAngleDeg).toBeGreaterThan(mid.weaponAngleDeg + 25);
    }
  });

  it('sweeps heavy abilities (Bonk, Rend, Smite) across North and South directions instead of freezing static', () => {
    for (const aimDeg of [90, -90]) {
      const rendWindup = getPoseMetrics('rend_heave', aimDeg, true);
      const rendMid = getPoseMetrics('slash_mid_fore', aimDeg, true);
      const rendEnd = getPoseMetrics('rend_rip', aimDeg, true);
      expect(rendWindup.weaponAngleDeg).toBeLessThan(rendMid.weaponAngleDeg - 35);
      expect(rendEnd.weaponAngleDeg).toBeGreaterThan(rendMid.weaponAngleDeg + 30);

      const bonkEnd = getPoseMetrics('bonk_slam', aimDeg, true);
      const smiteEnd = getPoseMetrics('smite_strike', aimDeg, true);
      expect(bonkEnd.weaponAngleDeg).toBeGreaterThan(aimDeg + 30);
      expect(smiteEnd.weaponAngleDeg).toBeGreaterThan(aimDeg + 30);
    }
  });

  it('stows shield on back with hilt glint during sheath_reach transition', () => {
    const reach = getPoseMetrics('sheath_reach', 0, false);
    expect(reach.shieldPos).toBe('back');
    expect(reach.isAttackPose).toBe(false);
    expect(reach.weaponGlint).toBe(true);
  });
});
