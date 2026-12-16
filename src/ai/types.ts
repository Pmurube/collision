import type { Declaration, Direction, FinalAction } from '../engine/types';
import type { PlayerView } from '../engine/view';
import type { Rng } from '../engine/random';

export type Difficulty = 'EASY' | 'NORMAL' | 'HARD';
export const DIFFICULTIES: readonly Difficulty[] = ['EASY', 'NORMAL', 'HARD'] as const;

/** Perfiles internos (no se muestran al jugador). */
export type BotProfile = 'IMPULSIVE' | 'CONSERVATIVE' | 'UNPREDICTABLE';

/**
 * Contrato de cualquier "cerebro" de bot.
 * IMPORTANTE: solo recibe una PlayerView (la misma información que vería un humano).
 */
export interface BotBrain {
  startRound(view: PlayerView): void;
  decideDeclaration(view: PlayerView): Declaration;
  decideFeint(view: PlayerView): Direction;
  decideFinal(view: PlayerView): FinalAction;
  /** Solo para depuración/tests. */
  readonly debug: { profile: BotProfile | null; difficulty: Difficulty };
}

export interface DifficultySettings {
  /** Cuántas rondas pasadas mira (Infinity = todas). */
  memoryRounds: number;
  /** Probabilidad de ignorar el análisis y decidir al azar. */
  noise: number;
  /** Pesos para elegir perfil en cada ronda. */
  profileWeights: Record<BotProfile, number>;
  /** Usa las declaraciones del humano (y su fiabilidad histórica). */
  readDeclarations: boolean;
  /** Condiciona el análisis según si los amagos actuales chocarían. */
  contextualPatterns: boolean;
  /** Evita repetir el mismo perfil/acción demasiadas veces seguidas. */
  antiPattern: boolean;
  /** Probabilidad de declarar completamente al azar (variedad). */
  randomDeclaration: number;
}

export type { Rng };
