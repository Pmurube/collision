/**
 * ANÁLISIS DEL HISTORIAL PÚBLICO.
 * Solo usa rondas TERMINADAS (en las que todo ya se ha revelado) y datos revelados de la ronda actual.
 */
import { collides } from '../engine/rules';
import type { CompletedRound, Direction, PlayerId } from '../engine/types';

export interface Rate {
  hits: number;
  total: number;
}

/** Estimación suavizada (Laplace): con pocos datos tiende a 0.5. */
export const smoothed = (r: Rate, prior = 0.5, strength = 2): number =>
  (r.hits + prior * strength) / (r.total + strength);

export function recent(history: CompletedRound[], memoryRounds: number): CompletedRound[] {
  if (!Number.isFinite(memoryRounds)) return history;
  return history.slice(Math.max(0, history.length - memoryRounds));
}

/** Frecuencia con la que `who` eligió CAMBIAR. Si `feintsCollided` se indica, solo cuenta rondas en esa situación. */
export function switchRate(history: CompletedRound[], who: PlayerId, feintsCollided?: boolean): Rate {
  let hits = 0;
  let total = 0;
  for (const h of history) {
    const fc = collides(h.resolution.feints.A, h.resolution.feints.B);
    if (feintsCollided !== undefined && fc !== feintsCollided) continue;
    total++;
    if (h.resolution.finalActions[who] === 'SWITCH') hits++;
  }
  return { hits, total };
}

const declaredDirection = (d: string): Direction | null =>
  d === 'PASS_LEFT' ? 'LEFT' : d === 'PASS_RIGHT' ? 'RIGHT' : null;

/** Cuando `who` declaró una dirección, ¿con qué frecuencia su AMAGO coincidió con ella? */
export function feintHonesty(history: CompletedRound[], who: PlayerId): Rate {
  let hits = 0;
  let total = 0;
  for (const h of history) {
    const d = declaredDirection(h.declarations[who]);
    if (!d) continue;
    total++;
    if (h.resolution.feints[who] === d) hits++;
  }
  return { hits, total };
}

/** Cuando `who` declaró una dirección, ¿con qué frecuencia su dirección FINAL coincidió con ella? */
export function finalHonesty(history: CompletedRound[], who: PlayerId): Rate {
  let hits = 0;
  let total = 0;
  for (const h of history) {
    const d = declaredDirection(h.declarations[who]);
    if (!d) continue;
    total++;
    if (h.resolution.finalDirections[who] === d) hits++;
  }
  return { hits, total };
}

/** Cuando `who` declaró querer (o no) chocar, ¿coincidía con su objetivo real revelado? */
export function goalHonesty(history: CompletedRound[], who: PlayerId): Rate {
  let hits = 0;
  let total = 0;
  for (const h of history) {
    const decl = h.declarations[who];
    if (decl !== 'WANT_COLLIDE' && decl !== 'WANT_AVOID') continue;
    total++;
    const truth = h.goals[who] === 'COLLIDE' ? 'WANT_COLLIDE' : 'WANT_AVOID';
    if (decl === truth) hits++;
  }
  return { hits, total };
}

export { declaredDirection };
