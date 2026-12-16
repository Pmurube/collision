import { describe, expect, it } from 'vitest';
import { applyAction, createDuel } from './duel';
import { RuleError } from './errors';
import type { Direction, DuelState, FinalAction, Goal, PerPlayer, TargetScore } from './types';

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

/** Ronda con resultado controlado mediante objetivos: 'A' | 'B' | 'both' | 'none'. Siempre hay esquiva. */
const GOALS_FOR: Record<'A' | 'B' | 'both' | 'none', PerPlayer<Goal>> = {
  A: { A: 'AVOID', B: 'COLLIDE' },
  B: { A: 'COLLIDE', B: 'AVOID' },
  both: { A: 'AVOID', B: 'AVOID' },
  none: { A: 'COLLIDE', B: 'COLLIDE' },
};

function playDuel(target: TargetScore, outcomes: ('A' | 'B' | 'both' | 'none')[]): DuelState {
  let s = createDuel({ targetScore: target, mode: 'VS_BOT' }, GOALS_FOR[outcomes[0]]);
  for (let i = 0; i < outcomes.length; i++) {
    s = playRound(s); // LEFT/LEFT + KEEP/KEEP = esquiva
    if (s.winner) {
      s = applyAction(s, { type: 'ADVANCE' });
      break;
    }
    if (i + 1 < outcomes.length) s = applyAction(s, { type: 'ADVANCE', nextGoals: GOALS_FOR[outcomes[i + 1]] });
  }
  return s;
}

describe('Máquina de estados', () => {
  it('empieza en OBJECTIVE, ronda 1, 0-0', () => {
    const s = createDuel({ targetScore: 3, mode: 'VS_BOT' }, AVOID_BOTH);
    expect(s.phase).toBe('OBJECTIVE');
    expect(s.round.index).toBe(1);
    expect(s.scores).toEqual({ A: 0, B: 0 });
  });
  it('recorre todas las fases en orden', () => {
    let s = createDuel({ targetScore: 3, mode: 'VS_BOT' }, AVOID_BOTH);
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
    // LEFT + (RIGHT→SWITCH→LEFT) = no chocan → ambos querían evitarlo
    expect(s.scores).toEqual({ A: 1, B: 1 });
  });
  it('no permite transiciones inválidas', () => {
    const s = createDuel({ targetScore: 3, mode: 'VS_BOT' }, AVOID_BOTH);
    expect(() => applyAction(s, { type: 'CONFIRM_FEINT', player: 'A', value: 'LEFT' })).toThrow(RuleError);
    expect(() => applyAction(s, { type: 'ADVANCE' })).toThrow(RuleError);
    let d = applyAction(s, { type: 'ACK_OBJECTIVE', player: 'A' });
    d = applyAction(d, { type: 'ACK_OBJECTIVE', player: 'B' });
    // No se puede avanzar sin que ambos confirmen
    d = applyAction(d, { type: 'CONFIRM_DECLARATION', player: 'A', value: 'PASS_LEFT' });
    expect(() => applyAction(d, { type: 'ADVANCE' })).toThrow(/PHASE_NOT_REVEALED/);
  });
  it('rechaza valores no válidos', () => {
    let s = createDuel({ targetScore: 3, mode: 'VS_BOT' }, AVOID_BOTH);
    s = applyAction(s, { type: 'ACK_OBJECTIVE', player: 'A' });
    s = applyAction(s, { type: 'ACK_OBJECTIVE', player: 'B' });
    expect(() => applyAction(s, { type: 'CONFIRM_DECLARATION', player: 'A', value: 'HACK' as never })).toThrow(RuleError);
  });
  it('no muta el estado original', () => {
    const s = createDuel({ targetScore: 3, mode: 'VS_BOT' }, AVOID_BOTH);
    const copy = JSON.stringify(s);
    applyAction(s, { type: 'ACK_OBJECTIVE', player: 'A' });
    expect(JSON.stringify(s)).toBe(copy);
  });
  it('los objetivos se reasignan cada ronda', () => {
    let s = createDuel({ targetScore: 3, mode: 'VS_BOT' }, AVOID_BOTH);
    s = playRound(s);
    s = applyAction(s, { type: 'ADVANCE', nextGoals: { A: 'COLLIDE', B: 'AVOID' } });
    expect(s.round.goals).toEqual({ A: 'COLLIDE', B: 'AVOID' });
    expect(s.round.index).toBe(2);
  });
  it('exige objetivos nuevos para continuar el duelo', () => {
    let s = createDuel({ targetScore: 3, mode: 'VS_BOT' }, AVOID_BOTH);
    s = playRound(s);
    expect(() => applyAction(s, { type: 'ADVANCE' })).toThrow(/MISSING_NEXT_GOALS/);
  });
});

describe('Confirmación y bloqueo', () => {
  function inDeclaration() {
    let s = createDuel({ targetScore: 3, mode: 'VS_BOT' }, AVOID_BOTH);
    s = applyAction(s, { type: 'ACK_OBJECTIVE', player: 'A' });
    return applyAction(s, { type: 'ACK_OBJECTIVE', player: 'B' });
  }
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
  });
});

describe('Duelos', () => {
  it('victoria a 3', () => {
    const s = playDuel(3, ['A', 'B', 'A', 'A']);
    expect(s.phase).toBe('DUEL_RESULT');
    expect(s.winner).toBe('A');
    expect(s.scores).toEqual({ A: 3, B: 1 });
  });
  it('victoria a 5', () => {
    const s = playDuel(5, ['B', 'B', 'none', 'B', 'A', 'B', 'B']);
    expect(s.winner).toBe('B');
    expect(s.scores).toEqual({ A: 1, B: 5 });
  });
  it('victoria a 7', () => {
    const s = playDuel(7, Array(7).fill('A'));
    expect(s.winner).toBe('A');
    expect(s.scores).toEqual({ A: 7, B: 0 });
  });
  it('empate al alcanzar la meta → ronda de desempate', () => {
    let s = createDuel({ targetScore: 3, mode: 'VS_BOT' }, GOALS_FOR.both);
    for (let i = 0; i < 3; i++) {
      s = playRound(s);
      s = applyAction(s, { type: 'ADVANCE', nextGoals: GOALS_FOR.both });
    }
    expect(s.scores).toEqual({ A: 3, B: 3 });
    expect(s.winner).toBeNull();
    expect(s.phase).toBe('OBJECTIVE');
    expect(s.round.isTiebreak).toBe(true);
  });
  it('desempate sin límite artificial: varias rondas de doble/ningún punto y después gana uno', () => {
    const s = playDuel(3, ['both', 'both', 'both', 'both', 'none', 'both', 'none', 'B']);
    expect(s.phase).toBe('DUEL_RESULT');
    expect(s.winner).toBe('B');
    expect(s.scores).toEqual({ A: 5, B: 6 });
    expect(s.history.filter((h) => h.isTiebreak).length).toBe(5);
  });
});
