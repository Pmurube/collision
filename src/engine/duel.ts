/**
 * MÁQUINA DE ESTADOS DEL DUELO (pura y determinista).
 *
 * Flujo de una ronda:
 *   OBJECTIVE → DECLARATION → FEINT → FINAL_DECISION → RESOLUTION → ROUND_RESULT
 *   → (OBJECTIVE de la siguiente ronda | DUEL_RESULT)
 * En cualquier momento antes de DUEL_RESULT un jugador puede abandonar (FORFEIT) y pierde.
 *
 * Cualquier acción no permitida lanza RuleError y el estado NO cambia.
 * La función `applyAction` nunca muta el estado recibido: devuelve uno nuevo.
 */
import { RuleError } from './errors';
import { duelWinner, isTiebreakRound, resolveRound } from './rules';
import {
  BEST_OF_OPTIONS,
  DECLARATIONS,
  DIRECTIONS,
  FINAL_ACTIONS,
  otherPlayer,
  type DuelAction,
  type DuelConfig,
  type DuelState,
  type Goal,
  type PerPlayer,
  type PlayerId,
  type RoundState,
  type TimedPhase,
} from './types';

function newRound(index: number, goals: PerPlayer<Goal>, tiebreak: boolean): RoundState {
  return {
    index,
    isTiebreak: tiebreak,
    goals: { ...goals },
    objectiveAck: { A: false, B: false },
    declarations: {},
    feints: {},
    finalActions: {},
    revealed: { DECLARATION: false, FEINT: false, FINAL_DECISION: false },
    resolution: null,
  };
}

export function createDuel(config: DuelConfig, firstGoals: PerPlayer<Goal>): DuelState {
  if (!BEST_OF_OPTIONS.includes(config.bestOf)) {
    throw new RuleError('INVALID_VALUE', `Formato no válido: mejor de ${config.bestOf}`);
  }
  return {
    config: { ...config },
    phase: 'OBJECTIVE',
    scores: { A: 0, B: 0 },
    round: newRound(1, firstGoals, false),
    history: [],
    winner: null,
    endReason: null,
    timeout: null,
    forfeitedBy: null,
  };
}

/** Valor confirmado de un jugador en una fase con decisión. */
export function confirmedValue(state: DuelState, phase: TimedPhase, player: PlayerId) {
  const r = state.round;
  if (phase === 'DECLARATION') return r.declarations[player];
  if (phase === 'FEINT') return r.feints[player];
  return r.finalActions[player];
}

export function hasConfirmed(state: DuelState, phase: TimedPhase, player: PlayerId): boolean {
  return confirmedValue(state, phase, player) !== undefined;
}

export function isTimedPhase(phase: string): phase is TimedPhase {
  return phase === 'DECLARATION' || phase === 'FEINT' || phase === 'FINAL_DECISION';
}

function requirePhase(state: DuelState, phase: DuelState['phase']) {
  if (state.phase === 'DUEL_RESULT') throw new RuleError('DUEL_FINISHED');
  if (state.phase !== phase) {
    throw new RuleError('INVALID_PHASE', `Se esperaba ${phase} y la fase actual es ${state.phase}`);
  }
}

function confirm<K extends 'declarations' | 'feints' | 'finalActions'>(
  state: DuelState,
  phase: TimedPhase,
  key: K,
  player: PlayerId,
  value: NonNullable<RoundState[K][PlayerId]>,
): DuelState {
  requirePhase(state, phase);
  if (state.round.revealed[phase]) throw new RuleError('PHASE_ALREADY_REVEALED');
  if (state.round[key][player] !== undefined) {
    throw new RuleError('ALREADY_CONFIRMED', `${player} ya confirmó en ${phase}`);
  }
  const bucket = { ...state.round[key], [player]: value } as RoundState[K];
  const bothConfirmed = bucket.A !== undefined && bucket.B !== undefined;
  return {
    ...state,
    round: {
      ...state.round,
      [key]: bucket,
      revealed: { ...state.round.revealed, [phase]: bothConfirmed },
    },
  };
}

export function applyAction(state: DuelState, action: DuelAction): DuelState {
  switch (action.type) {
    case 'ACK_OBJECTIVE': {
      requirePhase(state, 'OBJECTIVE');
      if (state.round.objectiveAck[action.player]) throw new RuleError('ALREADY_ACKNOWLEDGED');
      const objectiveAck = { ...state.round.objectiveAck, [action.player]: true };
      const both = objectiveAck.A && objectiveAck.B;
      return { ...state, phase: both ? 'DECLARATION' : 'OBJECTIVE', round: { ...state.round, objectiveAck } };
    }

    case 'CONFIRM_DECLARATION':
      if (!DECLARATIONS.includes(action.value)) throw new RuleError('INVALID_VALUE');
      return confirm(state, 'DECLARATION', 'declarations', action.player, action.value);

    case 'CONFIRM_FEINT':
      if (!DIRECTIONS.includes(action.value)) throw new RuleError('INVALID_VALUE');
      return confirm(state, 'FEINT', 'feints', action.player, action.value);

    case 'CONFIRM_FINAL':
      if (!FINAL_ACTIONS.includes(action.value)) throw new RuleError('INVALID_VALUE');
      return confirm(state, 'FINAL_DECISION', 'finalActions', action.player, action.value);

    case 'TIMEOUT': {
      requirePhase(state, action.phase);
      if (state.round.revealed[action.phase]) throw new RuleError('PHASE_ALREADY_REVEALED');
      if (hasConfirmed(state, action.phase, action.player)) {
        // Bloqueo después de confirmar: un jugador que ya confirmó no puede perder por tiempo.
        throw new RuleError('ALREADY_CONFIRMED', 'El jugador ya había confirmado');
      }
      return {
        ...state,
        phase: 'DUEL_RESULT',
        winner: otherPlayer(action.player),
        endReason: 'TIMEOUT',
        timeout: { player: action.player, phase: action.phase },
      };
    }

    case 'FORFEIT': {
      if (state.phase === 'DUEL_RESULT') throw new RuleError('DUEL_FINISHED');
      return {
        ...state,
        phase: 'DUEL_RESULT',
        winner: otherPlayer(action.player),
        endReason: 'FORFEIT',
        forfeitedBy: action.player,
      };
    }

    case 'ADVANCE':
      return advance(state, action.nextGoals);
  }
}

function advance(state: DuelState, nextGoals?: PerPlayer<Goal>): DuelState {
  const r = state.round;
  switch (state.phase) {
    case 'OBJECTIVE':
      throw new RuleError('INVALID_PHASE', 'OBJECTIVE avanza cuando ambos jugadores lo reconocen');
    case 'DECLARATION':
      if (!r.revealed.DECLARATION) throw new RuleError('PHASE_NOT_REVEALED');
      return { ...state, phase: 'FEINT' };
    case 'FEINT':
      if (!r.revealed.FEINT) throw new RuleError('PHASE_NOT_REVEALED');
      return { ...state, phase: 'FINAL_DECISION' };
    case 'FINAL_DECISION': {
      if (!r.revealed.FINAL_DECISION) throw new RuleError('PHASE_NOT_REVEALED');
      const resolution = resolveRound(
        r.goals,
        { A: r.feints.A!, B: r.feints.B! },
        { A: r.finalActions.A!, B: r.finalActions.B! },
      );
      return { ...state, phase: 'RESOLUTION', round: { ...r, resolution } };
    }
    case 'RESOLUTION': {
      const res = r.resolution!;
      const scores = { A: state.scores.A + res.points.A, B: state.scores.B + res.points.B };
      const completed = {
        index: r.index,
        isTiebreak: r.isTiebreak,
        goals: { ...r.goals },
        declarations: { A: r.declarations.A!, B: r.declarations.B! },
        resolution: res,
        scoresAfter: { ...scores },
      };
      const winner = duelWinner(scores, r.index, state.config.bestOf);
      return {
        ...state,
        phase: 'ROUND_RESULT',
        scores,
        history: [...state.history, completed],
        winner,
        endReason: winner ? 'SCORE' : null,
      };
    }
    case 'ROUND_RESULT': {
      if (state.winner) return { ...state, phase: 'DUEL_RESULT' };
      if (!nextGoals) throw new RuleError('MISSING_NEXT_GOALS');
      const next = r.index + 1;
      return { ...state, phase: 'OBJECTIVE', round: newRound(next, nextGoals, isTiebreakRound(next, state.config.bestOf)) };
    }
    case 'DUEL_RESULT':
      throw new RuleError('DUEL_FINISHED');
  }
}

/** ¿Hace falta generar objetivos nuevos para el siguiente ADVANCE? */
export function needsNextGoals(state: DuelState): boolean {
  return state.phase === 'ROUND_RESULT' && state.winner === null;
}
