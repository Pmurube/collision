/**
 * DURACIONES DE LAS ANIMACIONES (ms) — ajustables sin tocar reglas.
 * Con "velocidad rápida" se multiplican por FAST_FACTOR. "Saltar" acelera lo que queda
 * de la secuencia (SKIP_FACTOR) pero respeta SIEMPRE el orden de revelación.
 *
 * PAUSA_ENTRE_FASES: segundo extra al final de cada revelación para asimilar lo que hay en pantalla
 * antes de pasar a la siguiente fase (se puede saltar con "Saltar ▸▸").
 */
export const PAUSA_ENTRE_FASES = 1000;

export const TIMINGS = {
  /** Revelación de declaraciones: rival, propia (+ pausa), transición. */
  declarationReveal: [1900, 1700 + PAUSA_ENTRE_FASES, 500],
  /** Revelación de amagos: desplazamiento, pausa para leer (+ pausa). */
  feintReveal: [1000, 2000 + PAUSA_ENTRE_FASES],
  /** Destello tras confirmar la decisión final (aquí no aparece información nueva: sin pausa extra). */
  finalReveal: [700],
  /** Resolución: movimientos, choque/esquiva, misiones, ganadores (+ pausa). */
  resolution: [2000, 1600, 1800, 1900 + PAUSA_ENTRE_FASES],
} as const;

export const FAST_FACTOR = 0.5;
export const SKIP_FACTOR = 0.08;
