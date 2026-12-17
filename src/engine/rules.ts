/**
 * REGLAS PURAS DE COLLISION (obligatorias, no modificar sin cambiar el GDD).
 */
import type { Direction, FinalAction, Goal, PerPlayer, RoundResolution, PlayerId } from './types';
import type { Rng } from './random';

/**
 * TABLA DEFINITIVA DE COLISIONES (direcciones relativas a cada personaje):
 *   A izquierda + B izquierda = NO CHOCAN
 *   A izquierda + B derecha   = CHOCAN
 *   A derecha   + B izquierda = CHOCAN
 *   A derecha   + B derecha   = NO CHOCAN
 * Se calcula con lógica, nunca con coordenadas visuales.
 */
export function collides(a: Direction, b: Direction): boolean {
  if (a === 'LEFT' && b === 'LEFT') return false;
  if (a === 'LEFT' && b === 'RIGHT') return true;
  if (a === 'RIGHT' && b === 'LEFT') return true;
  return false; // RIGHT + RIGHT
}

export const oppositeDirection = (d: Direction): Direction => (d === 'LEFT' ? 'RIGHT' : 'LEFT');

/** MANTENER conserva el amago; CAMBIAR lo invierte. */
export function applyFinalAction(feint: Direction, action: FinalAction): Direction {
  return action === 'KEEP' ? feint : oppositeDirection(feint);
}

/** Acción necesaria para terminar en una dirección concreta partiendo de un amago. */
export function actionToReach(feint: Direction, target: Direction): FinalAction {
  return feint === target ? 'KEEP' : 'SWITCH';
}

export function isGoalAchieved(goal: Goal, collided: boolean): boolean {
  return goal === 'COLLIDE' ? collided : !collided;
}

/** Objetivo conseguido = 1 punto. No conseguido = 0. Nunca negativos. */
export function scoreRound(goals: PerPlayer<Goal>, collided: boolean): PerPlayer<0 | 1> {
  return {
    A: isGoalAchieved(goals.A, collided) ? 1 : 0,
    B: isGoalAchieved(goals.B, collided) ? 1 : 0,
  };
}

export function resolveRound(
  goals: PerPlayer<Goal>,
  feints: PerPlayer<Direction>,
  finalActions: PerPlayer<FinalAction>,
): RoundResolution {
  const finalDirections: PerPlayer<Direction> = {
    A: applyFinalAction(feints.A, finalActions.A),
    B: applyFinalAction(feints.B, finalActions.B),
  };
  const collided = collides(finalDirections.A, finalDirections.B);
  const points = scoreRound(goals, collided);
  return {
    feints: { ...feints },
    finalActions: { ...finalActions },
    finalDirections,
    collided,
    achieved: { A: points.A === 1, B: points.B === 1 },
    points,
  };
}

/** Cada jugador recibe CHOCAR o EVITAR de forma independiente, 50 % cada uno. */
export function drawGoals(rng: Rng): PerPlayer<Goal> {
  return {
    A: rng.next() < 0.5 ? 'COLLIDE' : 'AVOID',
    B: rng.next() < 0.5 ? 'COLLIDE' : 'AVOID',
  };
}

/**
 * FORMATO "AL MEJOR DE N RONDAS" (N = 3 o 5).
 * - Gana quien tenga más puntos al terminar las N rondas.
 * - Si el rival ya no puede alcanzarle con las rondas que quedan, el duelo termina antes
 *   (en cada ronda el que va por detrás puede recortar como máximo 1 punto).
 * - Si hay empate tras las N rondas, se juega una ronda más (y otra…) hasta desempatar. Sin límite.
 */
export function duelWinner(scores: PerPlayer<number>, roundsPlayed: number, bestOf: number): PlayerId | null {
  if (scores.A === scores.B) return null;
  const diff = Math.abs(scores.A - scores.B);
  const remaining = Math.max(0, bestOf - roundsPlayed);
  if (diff <= remaining) return null;
  return scores.A > scores.B ? 'A' : 'B';
}

/** Una ronda es de desempate si se juega después de las N rondas del formato. */
export function isTiebreakRound(roundIndex: number, bestOf: number): boolean {
  return roundIndex > bestOf;
}
