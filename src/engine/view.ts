/**
 * VISTA DE JUGADOR = lo que un jugador tiene derecho a saber.
 *
 * Es la ÚNICA información que reciben la interfaz y la inteligencia artificial.
 * - Nunca incluye el objetivo secreto del rival antes de la resolución.
 * - Nunca incluye una decisión del rival antes de que la fase se revele.
 * - Las selecciones sin confirmar ni siquiera existen en el motor.
 * En el futuro modo online, el servidor enviará exactamente esta estructura a cada cliente.
 */
import { isTimedPhase, hasConfirmed } from './duel';
import {
  otherPlayer,
  type CompletedRound,
  type Declaration,
  type Direction,
  type DuelConfig,
  type DuelEndReason,
  type DuelState,
  type FinalAction,
  type Goal,
  type PerPlayer,
  type Phase,
  type PlayerId,
  type RoundResolution,
  type TimedPhase,
} from './types';

export interface PublicSide {
  declaration: Declaration | null;
  feint: Direction | null;
  finalAction: FinalAction | null;
}

export interface PlayerView {
  viewer: PlayerId;
  opponent: PlayerId;
  config: DuelConfig;
  phase: Phase;
  roundIndex: number;
  isTiebreak: boolean;
  scores: PerPlayer<number>;
  ownGoal: Goal;
  /** Solo disponible a partir de RESOLUTION. */
  opponentGoal: Goal | null;
  own: PublicSide;
  /** Solo los valores de fases ya reveladas. */
  rival: PublicSide;
  /** ¿He confirmado en la fase actual? (acuse propio; nunca el del rival). */
  ownConfirmed: boolean;
  /** true cuando ambos confirmaron y la fase actual ya puede revelarse. */
  phaseRevealed: boolean;
  resolution: RoundResolution | null;
  history: CompletedRound[];
  winner: PlayerId | null;
  endReason: DuelEndReason | null;
  timeout: { player: PlayerId; phase: TimedPhase } | null;
  forfeitedBy: PlayerId | null;
}

const AFTER_RESOLUTION: Phase[] = ['RESOLUTION', 'ROUND_RESULT', 'DUEL_RESULT'];

export function buildPlayerView(state: DuelState, viewer: PlayerId): PlayerView {
  const r = state.round;
  const opp = otherPlayer(viewer);
  const resolved = AFTER_RESOLUTION.includes(state.phase) && r.resolution !== null;

  const rival: PublicSide = {
    declaration: r.revealed.DECLARATION ? (r.declarations[opp] ?? null) : null,
    feint: r.revealed.FEINT ? (r.feints[opp] ?? null) : null,
    finalAction: r.revealed.FINAL_DECISION ? (r.finalActions[opp] ?? null) : null,
  };
  const own: PublicSide = {
    declaration: r.declarations[viewer] ?? null,
    feint: r.feints[viewer] ?? null,
    finalAction: r.finalActions[viewer] ?? null,
  };

  return {
    viewer,
    opponent: opp,
    config: { ...state.config },
    phase: state.phase,
    roundIndex: r.index,
    isTiebreak: r.isTiebreak,
    scores: { ...state.scores },
    ownGoal: r.goals[viewer],
    opponentGoal: resolved ? r.goals[opp] : null,
    own,
    rival,
    ownConfirmed: isTimedPhase(state.phase) ? hasConfirmed(state, state.phase, viewer) : false,
    phaseRevealed: isTimedPhase(state.phase) ? r.revealed[state.phase] : false,
    resolution: resolved ? r.resolution : null,
    history: state.history.map((h) => JSON.parse(JSON.stringify(h)) as CompletedRound),
    winner: state.winner,
    endReason: state.endReason,
    timeout: state.timeout,
    forfeitedBy: state.forfeitedBy,
  };
}
