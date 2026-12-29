import { describe, expect, it, vi } from 'vitest';
import {
  classifyLevelUpCelebration,
  drawLevelUpGroundPass,
  drawLevelUpOverheadPass,
  hashCelebrationSeed,
  type ActiveLevelUpCelebration
} from '../levelUpCelebration';

function makeMockCanvasContext() {
  const gradStub = { addColorStop: vi.fn() };
  const ctx = {
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillRect: vi.fn(),
    strokeText: vi.fn(),
    fillText: vi.fn(),
    measureText: vi.fn((txt: string) => ({ width: txt.length * 10 })),
    createLinearGradient: vi.fn(() => gradStub),
    createRadialGradient: vi.fn(() => gradStub),
    fillStyle: '',
    strokeStyle: '',
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    font: '',
    textAlign: 'left',
    textBaseline: 'alphabetic'
  };
  return ctx as unknown as CanvasRenderingContext2D & {
    fillRect: ReturnType<typeof vi.fn>;
    fillText: ReturnType<typeof vi.fn>;
    stroke: ReturnType<typeof vi.fn>;
  };
}

describe('classifyLevelUpCelebration', () => {
  it('classifies combat level-ups as grand celebrations with 3 staggered overhead fireworks', () => {
    const spec = classifyLevelUpCelebration({
      id: 'ev_lvl_6',
      kind: 'levelup',
      text: 'LEVEL 6!',
      color: '#fde047'
    });
    expect(spec).not.toBeNull();
    expect(spec?.tier).toBe('grand');
    expect(spec?.label).toBe('LEVEL 6!');
    expect(spec?.durationMs).toBeGreaterThanOrEqual(2200);
    expect(spec?.rockets).toHaveLength(3);
    expect(spec!.rockets[0].burstT).toBeLessThan(spec!.rockets[1].burstT);
    expect(spec!.rockets[1].burstT).toBeLessThan(spec!.rockets[2].burstT);
  });

  it('classifies major milestone banners as grand celebrations', () => {
    const milestones = [
      '1ST JOB: KNIGHT',
      '2ND JOB: PALADIN',
      'QUEST COMPLETE!',
      'DIARY COMPLETE!',
      '★ PET DROP: Ember Pup',
      '★ MOUNT: Swift Pony',
      'STARFALL GRADUATE!',
      'TOWN TOUR COMPLETE!'
    ];
    for (const text of milestones) {
      const spec = classifyLevelUpCelebration({
        id: `m_${text}`,
        kind: 'levelup',
        text,
        color: '#38bdf8'
      });
      expect(spec?.tier, `expected grand celebration for "${text}"`).toBe('grand');
      expect(spec?.rockets).toHaveLength(3);
    }
  });

  it('classifies gathering, crafting, and combat skill level-ups as skill celebrations preserving skill hue', () => {
    const skills: Array<[string, string]> = [
      ['MINING Lv.4!', '#fb923c'],
      ['WOODCUTTING Lv.3!', '#9ae66e'],
      ['FISHING Lv.5!', '#63d2ff'],
      ['COOKING Lv.4!', '#ffb84d'],
      ['SMITHING Lv.3!', '#f472b6'],
      ['HERBLORE Lv.2!', '#4ade80'],
      ['RUNECRAFTING Lv.2!', '#a78bfa'],
      ['SLAYER LV.3!', '#f43f5e'],
      ['MELEE Lv.5!', '#88e3ff'],
      ['DEFENSE Lv.4!', '#a3e670']
    ];
    for (const [text, color] of skills) {
      const spec = classifyLevelUpCelebration({
        id: `s_${text}`,
        kind: 'skillup',
        text,
        color
      });
      expect(spec, `expected skill celebration for "${text}"`).not.toBeNull();
      expect(spec?.tier).toBe('skill');
      expect(spec?.primaryColor).toBe(color);
      expect(spec?.rockets).toHaveLength(2);
    }
  });

  it('ignores non-levelup status banners so routine popups do not fire fireworks', () => {
    const ignored = [
      { id: '1', kind: 'levelup' as const, text: 'FIGHT!', color: '#fde047' },
      { id: '2', kind: 'levelup' as const, text: 'STATS RESET!', color: '#38bdf8' },
      { id: '3', kind: 'levelup' as const, text: 'NEXT: Talk to Mara', color: '#fde047' },
      { id: '4', kind: 'levelup' as const, text: 'STOP VISITED!', color: '#fde047' },
      { id: '5', kind: 'skillup' as const, text: '+2 Fire Rune', color: '#a78bfa' },
      { id: '6', kind: 'skillup' as const, text: 'CONTRACT ACCEPTED', color: '#fde047' },
      { id: '7', kind: 'skillup' as const, text: 'QUEST PROGRESS', color: '#fde047' },
      { id: '8', kind: 'damage' as const, text: 'LEVEL 6!', color: '#fde047' }
    ];
    for (const ev of ignored) {
      expect(classifyLevelUpCelebration(ev), `expected null for "${ev.text}"`).toBeNull();
    }
  });
});

describe('level-up celebration rendering', () => {
  it('draws ground ray/rings and overhead fireworks/banner across active timestamps and skips expired frames', () => {
    const spec = classifyLevelUpCelebration({
      id: 'render_lvl_7',
      kind: 'levelup',
      text: 'LEVEL 7!',
      color: '#fde047'
    })!;
    const cel: ActiveLevelUpCelebration = {
      ...spec,
      id: 'render_lvl_7',
      trackedPlayerId: 'player_1',
      worldX: 10,
      worldY: 12,
      createdAt: 5000,
      seed: hashCelebrationSeed('render_lvl_7:LEVEL 7!'),
      bannerYOffsetPx: 0,
      suppressBeam: false
    };

    const ctx = makeMockCanvasContext();
    drawLevelUpGroundPass(ctx, cel, 240, 300, 48, 5000 + Math.round(cel.durationMs * 0.2));
    drawLevelUpOverheadPass(ctx, cel, 240, 300, 48, 5000 + Math.round(cel.durationMs * 0.35));
    expect(ctx.fillRect.mock.calls.length).toBeGreaterThan(20);
    expect(ctx.stroke.mock.calls.length).toBeGreaterThan(5);
    expect(ctx.fillText).toHaveBeenCalledWith('LEVEL 7!', 0, 0);

    // Expired celebration draws nothing
    const expiredCtx = makeMockCanvasContext();
    drawLevelUpGroundPass(expiredCtx, cel, 240, 300, 48, 5000 + cel.durationMs + 50);
    drawLevelUpOverheadPass(expiredCtx, cel, 240, 300, 48, 5000 + cel.durationMs + 50);
    expect(expiredCtx.fillRect).not.toHaveBeenCalled();
    expect(expiredCtx.fillText).not.toHaveBeenCalled();
  });

  it('respects suppressBeam when stacking simultaneous level-ups on the same player', () => {
    const spec = classifyLevelUpCelebration({
      id: 'stacked_skill',
      kind: 'skillup',
      text: 'MELEE Lv.5!',
      color: '#88e3ff'
    })!;
    const cel: ActiveLevelUpCelebration = {
      ...spec,
      id: 'stacked_skill',
      trackedPlayerId: 'player_1',
      worldX: 10,
      worldY: 12,
      createdAt: 1000,
      seed: 42,
      bannerYOffsetPx: 22,
      suppressBeam: true
    };
    const ctx = makeMockCanvasContext();
    drawLevelUpOverheadPass(ctx, cel, 240, 300, 48, 1000 + Math.round(cel.durationMs * 0.36));
    expect(ctx.fillText).toHaveBeenCalledWith('MELEE Lv.5!', 0, 0);
    expect(ctx.stroke.mock.calls.length).toBeGreaterThan(4);
  });
});
