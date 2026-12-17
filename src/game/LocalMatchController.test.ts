import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LocalMatchController } from './LocalMatchController';
import type { Scheduler } from './timing';

const fakeScheduler: Scheduler = {
  now: () => Date.now(),
  setTimeout: (fn, ms) => setTimeout(fn, ms),
  clearTimeout: (h) => clearTimeout(h as ReturnType<typeof setTimeout>),
};

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const make = (seed = 1, bestOf: 3 | 5 = 3) =>
  new LocalMatchController({ bestOf, difficulty: 'NORMAL', seed, scheduler: fakeScheduler });

describe('Controlador local y temporizadores', () => {
  it('la máquina reconoce su objetivo sola; el humano debe pulsar continuar', () => {
    const c = make();
    expect(c.getSnapshot().view.phase).toBe('OBJECTIVE');
    vi.advanceTimersByTime(60_000);
    expect(c.getSnapshot().view.phase).toBe('OBJECTIVE');
    c.acknowledgeObjective();
    expect(c.getSnapshot().view.phase).toBe('DECLARATION');
    expect(c.getSnapshot().timing?.durationMs).toBe(10_000);
  });

  it('tiempo agotado en declaración (10 s) → derrota por inactividad, sin bloqueo', () => {
    const c = make();
    c.acknowledgeObjective();
    vi.advanceTimersByTime(9_999);
    expect(c.getSnapshot().view.phase).toBe('DECLARATION');
    vi.advanceTimersByTime(1);
    const v = c.getSnapshot().view;
    expect(v.phase).toBe('DUEL_RESULT');
    expect(v.winner).toBe('B');
    expect(v.endReason).toBe('TIMEOUT');
    expect(v.timeout).toEqual({ player: 'A', phase: 'DECLARATION' });
  });

  it('confirmar a tiempo evita la derrota; la máquina siempre confirma dentro del límite', () => {
    const c = make();
    c.acknowledgeObjective();
    expect(c.confirmDeclaration('PASS_LEFT')).toBe(true);
    vi.advanceTimersByTime(9_999);
    const v = c.getSnapshot().view;
    expect(v.phase).toBe('DECLARATION');
    expect(v.phaseRevealed).toBe(true);
    expect(v.rival.declaration).not.toBeNull();
  });

  it('bloqueo después de confirmar: la segunda confirmación se rechaza', () => {
    const c = make();
    c.acknowledgeObjective();
    expect(c.confirmDeclaration('PASS_LEFT')).toBe(true);
    expect(c.confirmDeclaration('PASS_RIGHT')).toBe(false);
    expect(c.getSnapshot().view.own.declaration).toBe('PASS_LEFT');
    expect(c.getSnapshot().lastError).toBe('ALREADY_CONFIRMED');
  });

  it('el rival no se revela antes de que ambos confirmen', () => {
    const c = make();
    c.acknowledgeObjective();
    vi.advanceTimersByTime(9_000);
    expect(c.getSnapshot().view.rival.declaration).toBeNull();
    c.confirmDeclaration('NO_REVEAL');
    expect(c.getSnapshot().view.rival.declaration).not.toBeNull();
  });

  it('límites de amago (7 s) y última decisión (5 s)', () => {
    const c = make(5);
    c.acknowledgeObjective();
    c.confirmDeclaration('NO_REVEAL');
    vi.advanceTimersByTime(3_000);
    c.advance();
    expect(c.getSnapshot().view.phase).toBe('FEINT');
    expect(c.getSnapshot().timing?.durationMs).toBe(7_000);
    c.confirmFeint('LEFT');
    vi.advanceTimersByTime(3_000);
    c.advance();
    expect(c.getSnapshot().view.phase).toBe('FINAL_DECISION');
    expect(c.getSnapshot().timing?.durationMs).toBe(5_000);
    vi.advanceTimersByTime(5_000);
    expect(c.getSnapshot().view.endReason).toBe('TIMEOUT');
    expect(c.getSnapshot().view.timeout?.phase).toBe('FINAL_DECISION');
  });

  it('abandonar: derrota inmediata y se paran los relojes (no hay tiempo agotado después)', () => {
    const c = make();
    c.acknowledgeObjective();
    expect(c.forfeit()).toBe(true);
    const v = c.getSnapshot().view;
    expect(v.phase).toBe('DUEL_RESULT');
    expect(v.endReason).toBe('FORFEIT');
    expect(v.winner).toBe('B');
    vi.advanceTimersByTime(30_000);
    expect(c.getSnapshot().view.endReason).toBe('FORFEIT');
    expect(c.forfeit()).toBe(false);
  });

  for (const bestOf of [3, 5] as const) {
    it(`duelo completo al mejor de ${bestOf} contra la máquina (con desempates si aparecen)`, () => {
      for (let seed = 1; seed <= 20; seed++) {
        const c = make(seed, bestOf);
        let guard = 0;
        while (c.getSnapshot().view.phase !== 'DUEL_RESULT' && guard++ < 3000) {
          const v = c.getSnapshot().view;
          switch (v.phase) {
            case 'OBJECTIVE':
              c.acknowledgeObjective();
              break;
            case 'DECLARATION':
              if (!v.ownConfirmed) c.confirmDeclaration('NO_REVEAL');
              else if (v.phaseRevealed) c.advance();
              else vi.advanceTimersByTime(250);
              break;
            case 'FEINT':
              if (!v.ownConfirmed) c.confirmFeint(seed % 2 ? 'LEFT' : 'RIGHT');
              else if (v.phaseRevealed) c.advance();
              else vi.advanceTimersByTime(250);
              break;
            case 'FINAL_DECISION':
              if (!v.ownConfirmed) c.confirmFinal(v.roundIndex % 2 ? 'KEEP' : 'SWITCH');
              else if (v.phaseRevealed) c.advance();
              else vi.advanceTimersByTime(250);
              break;
            default:
              c.advance();
          }
        }
        const v = c.getSnapshot().view;
        expect(v.phase).toBe('DUEL_RESULT');
        expect(v.endReason).toBe('SCORE');
        const w = v.winner!;
        const l = w === 'A' ? 'B' : 'A';
        expect(v.scores[w]).toBeGreaterThan(v.scores[l]);
        const remaining = Math.max(0, bestOf - v.history.length);
        expect(v.scores[w] - v.scores[l]).toBeGreaterThan(remaining);
        c.dispose();
      }
    });
  }
});
