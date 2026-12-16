import type { TimedPhase } from '../engine/types';

/** Límites de tiempo (ms). En online los gestionará el servidor. */
export const PHASE_TIME_LIMIT_MS: Record<TimedPhase, number> = {
  DECLARATION: 10_000,
  FEINT: 7_000,
  FINAL_DECISION: 5_000,
};

/** Abstracción del reloj para poder usar temporizadores falsos en los tests. */
export interface Scheduler {
  now(): number;
  setTimeout(fn: () => void, ms: number): unknown;
  clearTimeout(handle: unknown): void;
}

export const browserScheduler: Scheduler = {
  now: () => Date.now(),
  setTimeout: (fn, ms) => globalThis.setTimeout(fn, ms),
  clearTimeout: (h) => globalThis.clearTimeout(h as ReturnType<typeof setTimeout>),
};
