import { describe, expect, it } from 'vitest';
import { applyAction, createDuel } from './duel';
import { RuleError } from './errors';
import type { BestOf, Direction, DuelState, FinalAction, Goal, PerPlayer } from './types';

const AVOID_BOTH: PerPlayer<Goal> = { A: 'AVOID', B: 'AVOID' };

/** Juega una ronda completa desde OBJECTIVE hasta ROUND_RESULT. */
function playRound(
  s: DuelState,
  feints: PerPlayer<Direction> = { A: 'LEFT', B: 'LEFT' },
  finals: PerPlayer<FinalAction> = { A: 'KEEP', B: 'KEEP' },
): DuelState {
  s = applyAction(s, { type: 'ACK_OBJECTIVE', player: 'A' });
  s = applyAction(s, { type: 'ACK_OBJECTIVE', player: 'B' });
  s = applyAction(s, { type: 'CONFIRM_DECLARATION', player: 'A', value: 'NO_REVEAL' });
  s = applyAction(s, { type: 'CONFIRM_DECLARATION', player: 'B', value: 'PASS_LEFT' });
  s = applyAction(s, { type: 'ADVANCE' });
  s = applyAction(s, { type: 'CONFIRM_FEINT', player: 'A', value: feints.A });
  s = applyAction(s, { type: 'CONFIRM_FEINT', player: 'B', value: feints.B });
  s = applyAction(s, { type: 'ADVANCE' });
  s = applyAction(s, { type: 'CONFIRM_FINAL', player: 'A', value: finals.A });
  s = applyAction(s, { type: 'CONFIRM_FINAL', player: 'B', value: finals.B });
  s = applyAction(s, { type: 'ADVANCE' }); // → RESOLUTION
  s = applyAction(s, { type: 'ADVANCE' }); // → ROUND_RESULT
  return s;
}

/** Ronda con resultado controlado mediante objetivos. Siempre hay esquiva (LEFT/LEFT + KEEP/KEEP). */
type Outcome = 'A' | 'B' | 'both' | 'none';
const GOALS_FOR: Record<Outcome, PerPlayer<Goal>> = {
  A: { A: 'AVOID', B: 'COLLIDE' },
  B: { A: 'COLLIDE', B: 'AVOID' },
  both: { A: 'AVOID', B: 'AVOID' },
  none: { A: 'COLLIDE', B: 'COLLIDE' },
};

/** Juega las rondas indicadas; para en cuanto hay ganador. */
function playDuel(bestOf: BestOf, outcomes: Outcome[]) {
  let s = createDuel({ bestOf, mode: 'VS_BOT' }, GOALS_FOR[outcomes[0]]);
  let played = 0;
  for (let i = 0; i < outcomes.length; i++) {
    s = playRound(s);
    played++;
    if (s.winner) {
      s = applyAction(s, { type: 'ADVANCE' });
      break;
    }
    if (i + 1 < outcomes.length) s = applyAction(s, { type: 'ADVANCE', nextGoals: GOALS_FOR[outcomes[i + 1]] });
  }
  return { s, played };
}

function inDeclaration(bestOf: BestOf = 3) {
  let s = createDuel({ bestOf, mode: 'VS_BOT' }, AVOID_BOTH);
  s = applyAction(s, { type: 'ACK_OBJECTIVE', player: 'A' });
  return applyAction(s, { type: 'ACK_OBJECTIVE', player: 'B' });
}

describe('Máquina de estados', () => {
  it('empieza en OBJECTIVE, ronda 1, 0-0', () => {
    const s = createDuel({ bestOf: 3, mode: 'VS_BOT' }, AVOID_BOTH);
    expect(s.phase).toBe('OBJECTIVE');
    expect(s.round.index).toBe(1);
    expect(s.scores).toEqual({ A: 0, B: 0 });
  });
  it('solo admite mejor de 3 o de 5', () => {
    expect(() => createDuel({ bestOf: 7 as BestOf, mode: 'VS_BOT' }, AVOID_BOTH)).toThrow(RuleError);
  });
  it('recorre todas las fases en orden', () => {
    let s = createDuel({ bestOf: 3, mode: 'VS_BOT' }, AVOID_BOTH);
    const phases: string[] = [s.phase];
    s = applyAction(s, { type: 'ACK_OBJECTIVE', player: 'A' });
    s = applyAction(s, { type: 'ACK_OBJECTIVE', player: 'B' });
    phases.push(s.phase);
    s = applyAction(s, { type: 'CONFIRM_DECLARATION', player: 'A', value: 'WANT_AVOID' });
    s = applyAction(s, { type: 'CONFIRM_DECLARATION', player: 'B', value: 'WANT_AVOID' });
    s = applyAction(s, { type: 'ADVANCE' });
    phases.push(s.phase);
    s = applyAction(s, { type: 'CONFIRM_FEINT', player: 'A', value: 'LEFT' });
    s = applyAction(s, { type: 'CONFIRM_FEINT', player: 'B', value: 'RIGHT' });
    s = applyAction(s, { type: 'ADVANCE' });
    phases.push(s.phase);
    s = applyAction(s, { type: 'CONFIRM_FINAL', player: 'A', value: 'KEEP' });
    s = applyAction(s, { type: 'CONFIRM_FINAL', player: 'B', value: 'SWITCH' });
    s = applyAction(s, { type: 'ADVANCE' });
    phases.push(s.phase);
    s = applyAction(s, { type: 'ADVANCE' });
    phases.push(s.phase);
    expect(phases).toEqual(['OBJECTIVE', 'DECLARATION', 'FEINT', 'FINAL_DECISION', 'RESOLUTION', 'ROUND_RESULT']);
    expect(s.scores).toEqual({ A: 1, B: 1 });
  });
  it('no permite transiciones inválidas', () => {
    const s = createDuel({ bestOf: 3, mode: 'VS_BOT' }, AVOID_BOTH);
    expect(() => applyAction(s, { type: 'CONFIRM_FEINT', player: 'A', value: 'LEFT' })).toThrow(RuleError);
    expect(() => applyAction(s, { type: 'ADVANCE' })).toThrow(RuleError);
    const d = applyAction(inDeclaration(), { type: 'CONFIRM_DECLARATION', player: 'A', value: 'PASS_LEFT' });
    expect(() => applyAction(d, { type: 'ADVANCE' })).toThrow(/PHASE_NOT_REVEALED/);
  });
  it('rechaza valores no válidos', () => {
    expect(() => applyAction(inDeclaration(), { type: 'CONFIRM_DECLARATION', player: 'A', value: 'HACK' as never })).toThrow(RuleError);
  });
  it('no muta el estado original', () => {
    const s = createDuel({ bestOf: 3, mode: 'VS_BOT' }, AVOID_BOTH);
    const copy = JSON.stringify(s);
    applyAction(s, { type: 'ACK_OBJECTIVE', player: 'A' });
    applyAction(s, { type: 'FORFEIT', player: 'A' });
    expect(JSON.stringify(s)).toBe(copy);
  });
  it('los objetivos se reasignan cada ronda', () => {
    let s = playRound(createDuel({ bestOf: 3, mode: 'VS_BOT' }, AVOID_BOTH));
    s = applyAction(s, { type: 'ADVANCE', nextGoals: { A: 'COLLIDE', B: 'AVOID' } });
    expect(s.round.goals).toEqual({ A: 'COLLIDE', B: 'AVOID' });
    expect(s.round.index).toBe(2);
  });
  it('exige objetivos nuevos para continuar el duelo', () => {
    const s = playRound(createDuel({ bestOf: 3, mode: 'VS_BOT' }, AVOID_BOTH));
    expect(() => applyAction(s, { type: 'ADVANCE' })).toThrow(/MISSING_NEXT_GOALS/);
  });
});

describe('Confirmación y bloqueo', () => {
  it('confirmar bloquea la decisión (no se puede volver a confirmar)', () => {
    const s = applyAction(inDeclaration(), { type: 'CONFIRM_DECLARATION', player: 'A', value: 'PASS_LEFT' });
    expect(() => applyAction(s, { type: 'CONFIRM_DECLARATION', player: 'A', value: 'PASS_RIGHT' })).toThrow(/ALREADY_CONFIRMED/);
    expect(s.round.declarations.A).toBe('PASS_LEFT');
  });
  it('tras confirmar no se puede perder por tiempo', () => {
    const s = applyAction(inDeclaration(), { type: 'CONFIRM_DECLARATION', player: 'A', value: 'PASS_LEFT' });
    expect(() => applyAction(s, { type: 'TIMEOUT', player: 'A', phase: 'DECLARATION' })).toThrow(/ALREADY_CONFIRMED/);
  });
  it('tiempo agotado sin confirmar = derrota por inactividad', () => {
    const s = applyAction(inDeclaration(), { type: 'TIMEOUT', player: 'A', phase: 'DECLARATION' });
    expect(s.phase).toBe('DUEL_RESULT');
    expect(s.winner).toBe('B');
    expect(s.endReason).toBe('TIMEOUT');
    expect(s.timeout).toEqual({ player: 'A', phase: 'DECLARATION' });
  });
  it('después de terminar el duelo no se aceptan más acciones', () => {
    const s = applyAction(inDeclaration(), { type: 'TIMEOUT', player: 'A', phase: 'DECLARATION' });
    expect(() => applyAction(s, { type: 'ADVANCE' })).toThrow(/DUEL_FINISHED/);
    expect(() => applyAction(s, { type: 'FORFEIT', player: 'A' })).toThrow(/DUEL_FINISHED/);
  });
});

describe('Abandono', () => {
  it('abandonar en cualquier fase = derrota, gana el rival', () => {
    let s = createDuel({ bestOf: 5, mode: 'VS_BOT' }, AVOID_BOTH);
    const states: DuelState[] = [s];
    s = applyAction(s, { type: 'ACK_OBJECTIVE', player: 'A' });
    s = applyAction(s, { type: 'ACK_OBJECTIVE', player: 'B' });
    states.push(s);
    s = applyAction(s, { type: 'CONFIRM_DECLARATION', player: 'A', value: 'NO_REVEAL' });
    s = applyAction(s, { type: 'CONFIRM_DECLARATION', player: 'B', value: 'NO_REVEAL' });
    s = applyAction(s, { type: 'ADVANCE' });
    states.push(s);
    s = applyAction(s, { type: 'CONFIRM_FEINT', player: 'A', value: 'LEFT' });
    s = applyAction(s, { type: 'CONFIRM_FEINT', player: 'B', value: 'LEFT' });
    s = applyAction(s, { type: 'ADVANCE' });
    states.push(s);
    s = applyAction(s, { type: 'CONFIRM_FINAL', player: 'A', value: 'KEEP' });
    s = applyAction(s, { type: 'CONFIRM_FINAL', player: 'B', value: 'KEEP' });
    s = applyAction(s, { type: 'ADVANCE' });
    states.push(s);
    s = applyAction(s, { type: 'ADVANCE' });
    states.push(s);
    expect(states.map((x) => x.phase)).toEqual(['OBJECTIVE', 'DECLARATION', 'FEINT', 'FINAL_DECISION', 'RESOLUTION', 'ROUND_RESULT']);
    for (const st of states) {
      const f = applyAction(st, { type: 'FORFEIT', player: 'A' });
      expect(f.phase).toBe('DUEL_RESULT');
      expect(f.winner).toBe('B');
      expect(f.endReason).toBe('FORFEIT');
      expect(f.forfeitedBy).toBe('A');
    }
  });
  it('abandonar ganando también es derrota', () => {
    let s = createDuel({ bestOf: 5, mode: 'VS_BOT' }, GOALS_FOR.A);
    s = playRound(s);
    expect(s.scores.A).toBeGreaterThan(s.scores.B);
    s = applyAction(s, { type: 'FORFEIT', player: 'A' });
    expect(s.winner).toBe('B');
  });
});

describe('Duelos al mejor de 3 y de 5', () => {
  it('mejor de 3: 2-1 tras 3 rondas', () => {
    const { s, played } = playDuel(3, ['A', 'B', 'A']);
    expect(s.phase).toBe('DUEL_RESULT');
    expect(s.winner).toBe('A');
    expect(s.scores).toEqual({ A: 2, B: 1 });
    expect(played).toBe(3);
  });
  it('mejor de 3: termina en la ronda 2 si va 2-0', () => {
    const { s, played } = playDuel(3, ['B', 'B', 'A']);
    expect(s.winner).toBe('B');
    expect(s.scores).toEqual({ A: 0, B: 2 });
    expect(played).toBe(2);
  });
  it('mejor de 3: ganar con 1-0 (rondas sin puntos)', () => {
    const { s, played } = playDuel(3, ['none', 'A', 'none']);
    expect(s.winner).toBe('A');
    expect(s.scores).toEqual({ A: 1, B: 0 });
    expect(played).toBe(3);
  });
  it('mejor de 5: 3-2 tras 5 rondas', () => {
    const { s, played } = playDuel(5, ['A', 'B', 'A', 'B', 'A']);
    expect(s.winner).toBe('A');
    expect(s.scores).toEqual({ A: 3, B: 2 });
    expect(played).toBe(5);
  });
  it('mejor de 5: termina en la ronda 3 si va 3-0', () => {
    const { s, played } = playDuel(5, ['B', 'B', 'B', 'A', 'A']);
    expect(s.winner).toBe('B');
    expect(played).toBe(3);
  });
  it('empate tras 3 rondas → ronda de desempate marcada como tal', () => {
    let s = createDuel({ bestOf: 3, mode: 'VS_BOT' }, GOALS_FOR.A);
    s = playRound(s);
    s = applyAction(s, { type: 'ADVANCE', nextGoals: GOALS_FOR.B });
    s = playRound(s);
    s = applyAction(s, { type: 'ADVANCE', nextGoals: GOALS_FOR.both });
    s = playRound(s);
    expect(s.scores).toEqual({ A: 2, B: 2 });
    expect(s.winner).toBeNull();
    s = applyAction(s, { type: 'ADVANCE', nextGoals: GOALS_FOR.none });
    expect(s.phase).toBe('OBJECTIVE');
    expect(s.round.index).toBe(4);
    expect(s.round.isTiebreak).toBe(true);
  });
  it('desempate sin límite artificial: varias rondas extra empatadas y después gana uno', () => {
    const { s, played } = playDuel(5, ['both', 'both', 'none', 'both', 'none', 'both', 'none', 'both', 'B']);
    expect(s.phase).toBe('DUEL_RESULT');
    expect(s.winner).toBe('B');
    expect(played).toBe(9);
    expect(s.history.filter((h) => h.isTiebreak).length).toBe(4);
  });
  it('las rondas normales no se marcan como desempate', () => {
    const { s } = playDuel(5, ['both', 'both', 'both', 'both', 'A']);
    expect(s.history.every((h) => !h.isTiebreak)).toBe(true);
  });
});
