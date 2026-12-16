/**
 * DURACIONES DE LAS ANIMACIONES (ms) — ajustables sin tocar reglas.
 * Con "velocidad rápida" se multiplican por FAST_FACTOR. "Saltar" acelera lo que queda
 * de la secuencia (SKIP_FACTOR) pero respeta SIEMPRE el orden de revelación.
 */
export const TIMINGS = {
  /** Revelación de declaraciones: rival, propia, transición. */
  declarationReveal: [1900, 1700, 500],
  /** Revelación de amagos: desplazamiento, pausa para leer. */
  feintReveal: [1000, 2000],
  /** Destello tras confirmar la decisión final. */
  finalReveal: [700],
  /** Resolución: movimientos, choque/esquiva, misiones, ganadores. */
  resolution: [2000, 1600, 1800, 1900],
} as const;

export const FAST_FACTOR = 0.5;
export const SKIP_FACTOR = 0.08;
