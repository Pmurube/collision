import { describe, expect, it } from 'vitest';
import {
  applyFinalAction,
  collides,
  drawGoals,
  duelWinner,
  isTiebreak,
  resolveRound,
  scoreRound,
} from './rules';
import { createSeededRng, createSequenceRng } from './random';
import { physicallyCollide, screenSide } from '../animation/camera';
import type { Direction, Goal, PlayerId } from './types';

describe('Tabla de colisiones (obligatoria)', () => {
  it('izquierda + izquierda = NO CHOCAN', () => expect(collides('LEFT', 'LEFT')).toBe(false));
  it('izquierda + derecha = CHOCAN', () => expect(collides('LEFT', 'RIGHT')).toBe(true));
  it('derecha + izquierda = CHOCAN', () => expect(collides('RIGHT', 'LEFT')).toBe(true));
  it('derecha + derecha = NO CHOCAN', () => expect(collides('RIGHT', 'RIGHT')).toBe(false));
});

describe('Geometría y cámaras (sin invertir imágenes)', () => {
  const dirs: Direction[] = ['LEFT', 'RIGHT'];
  const viewers: PlayerId[] = ['A', 'B'];
  for (const a of dirs)
    for (const b of dirs) {
      it(`posición física coincide con la tabla lógica: A ${a} / B ${b}`, () => {
        expect(physicallyCollide(a, b)).toBe(collides(a, b));
      });
      for (const v of viewers) {
        it(`cámara de ${v}: mismo lado de pantalla ⇔ choque (A ${a} / B ${b})`, () => {
          const same = screenSide(v, 'A', a) === screenSide(v, 'B', b);
          expect(same).toBe(collides(a, b));
        });
      }
    }
  it('el propio personaje (de espaldas) se mueve hacia SU derecha = derecha de pantalla', () => {
    expect(screenSide('A', 'A', 'RIGHT')).toBe(1);
    expect(screenSide('B', 'B', 'RIGHT')).toBe(1);
  });
  it('el rival (de frente) que va hacia SU derecha se ve en el lado opuesto de la pantalla', () => {
    expect(screenSide('A', 'B', 'RIGHT')).toBe(-1);
    expect(screenSide('B', 'A', 'RIGHT')).toBe(-1);
  });
});

describe('Decisión final', () => {
  it('MANTENER conserva la dirección del amago', () => {
    expect(applyFinalAction('LEFT', 'KEEP')).toBe('LEFT');
    expect(applyFinalAction('RIGHT', 'KEEP')).toBe('RIGHT');
  });
  it('CAMBIAR invierte la dirección del amago', () => {
    expect(applyFinalAction('LEFT', 'SWITCH')).toBe('RIGHT');
    expect(applyFinalAction('RIGHT', 'SWITCH')).toBe('LEFT');
  });
  it('resolveRound aplica decisión final y después la tabla', () => {
    const r = resolveRound({ A: 'COLLIDE', B: 'AVOID' }, { A: 'LEFT', B: 'LEFT' }, { A: 'SWITCH', B: 'KEEP' });
    expect(r.finalDirections).toEqual({ A: 'RIGHT', B: 'LEFT' });
    expect(r.collided).toBe(true);
    expect(r.points).toEqual({ A: 1, B: 0 });
  });
});

describe('Objetivos: las cuatro combinaciones', () => {
  const cases: [Goal, Goal][] = [
    ['COLLIDE', 'AVOID'],
    ['AVOID', 'COLLIDE'],
    ['COLLIDE', 'COLLIDE'],
    ['AVOID', 'AVOID'],
  ];
  it('se pueden generar las cuatro combinaciones', () => {
    const seq = createSequenceRng([0.1, 0.9, 0.9, 0.1, 0.1, 0.1, 0.9, 0.9]);
    const got = [drawGoals(seq), drawGoals(seq), drawGoals(seq), drawGoals(seq)].map((g) => [g.A, g.B]);
    expect(got).toEqual(cases);
  });
  it('son aproximadamente equiprobables (50 % independiente)', () => {
    const rng = createSeededRng(42);
    const counts: Record<string, number> = {};
    const N = 40000;
    for (let i = 0; i < N; i++) {
      const g = drawGoals(rng);
      counts[g.A + g.B] = (counts[g.A + g.B] ?? 0) + 1;
    }
    for (const [a, b] of cases) expect(Math.abs(counts[a + b] / N - 0.25)).toBeLessThan(0.02);
  });
  for (const [a, b] of cases) {
    it(`puntuación A=${a} B=${b} con choque y sin choque`, () => {
      const withCrash = scoreRound({ A: a, B: b }, true);
      const noCrash = scoreRound({ A: a, B: b }, false);
      expect(withCrash).toEqual({ A: a === 'COLLIDE' ? 1 : 0, B: b === 'COLLIDE' ? 1 : 0 });
      expect(noCrash).toEqual({ A: a === 'AVOID' ? 1 : 0, B: b === 'AVOID' ? 1 : 0 });
    });
  }
});

describe('Puntuación de ronda', () => {
  it('gana solo A', () => expect(scoreRound({ A: 'COLLIDE', B: 'AVOID' }, true)).toEqual({ A: 1, B: 0 }));
  it('gana solo B', () => expect(scoreRound({ A: 'COLLIDE', B: 'AVOID' }, false)).toEqual({ A: 0, B: 1 }));
  it('ganan ambos', () => expect(scoreRound({ A: 'COLLIDE', B: 'COLLIDE' }, true)).toEqual({ A: 1, B: 1 }));
  it('no gana ninguno', () => expect(scoreRound({ A: 'AVOID', B: 'AVOID' }, true)).toEqual({ A: 0, B: 0 }));
  it('nunca hay puntos negativos', () => {
    for (const c of [true, false])
      for (const a of ['COLLIDE', 'AVOID'] as Goal[])
        for (const b of ['COLLIDE', 'AVOID'] as Goal[]) {
          const p = scoreRound({ A: a, B: b }, c);
          expect(p.A).toBeGreaterThanOrEqual(0);
          expect(p.B).toBeGreaterThanOrEqual(0);
        }
  });
});

describe('Fin del duelo', () => {
  it('no termina antes de alcanzar la meta', () => expect(duelWinner({ A: 2, B: 1 }, 3)).toBeNull());
  it('termina al alcanzar la meta con ventaja', () => expect(duelWinner({ A: 3, B: 2 }, 3)).toBe('A'));
  it('empate al alcanzar la meta: sigue y es desempate', () => {
    expect(duelWinner({ A: 3, B: 3 }, 3)).toBeNull();
    expect(isTiebreak({ A: 3, B: 3 }, 3)).toBe(true);
  });
  it('empate por debajo de la meta NO es desempate', () => expect(isTiebreak({ A: 2, B: 2 }, 3)).toBe(false));
  it('desempate sin límite: 9-9 sigue, 10-9 gana', () => {
    expect(duelWinner({ A: 9, B: 9 }, 3)).toBeNull();
    expect(duelWinner({ A: 9, B: 10 }, 3)).toBe('B');
  });
});
