/**
 * Aleatoriedad CONTROLABLE.
 * Con la misma semilla se obtiene siempre la misma secuencia (útil para tests y depuración).
 * En el navegador puedes forzar una semilla con ?seed=1234 en la URL.
 */
export interface Rng {
  /** Número en [0, 1). */
  next(): number;
}

/** Generador mulberry32: pequeño, rápido y determinista. */
export function createSeededRng(seed: number): Rng {
  let a = seed >>> 0;
  return {
    next() {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
  };
}

export function randomSeed(): number {
  if (typeof crypto !== 'undefined' && 'getRandomValues' in crypto) {
    return crypto.getRandomValues(new Uint32Array(1))[0];
  }
  return Math.floor(Math.random() * 2 ** 32);
}

export const chance = (rng: Rng, probability: number): boolean => rng.next() < probability;

export function pick<T>(rng: Rng, items: readonly T[]): T {
  if (items.length === 0) throw new Error('pick() con lista vacía');
  return items[Math.min(items.length - 1, Math.floor(rng.next() * items.length))];
}

/** Elige una clave según pesos relativos. */
export function weightedPick<K extends string>(rng: Rng, weights: Record<K, number>): K {
  const entries = Object.entries(weights) as [K, number][];
  const total = entries.reduce((s, [, w]) => s + Math.max(0, w), 0);
  if (total <= 0) return entries[0][0];
  let r = rng.next() * total;
  for (const [k, w] of entries) {
    r -= Math.max(0, w);
    if (r < 0) return k;
  }
  return entries[entries.length - 1][0];
}

/** Rng que devuelve una secuencia fija (solo para tests). */
export function createSequenceRng(values: number[]): Rng {
  let i = 0;
  return { next: () => values[i++ % values.length] };
}
