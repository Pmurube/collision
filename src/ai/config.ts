/**
 * PARÁMETROS DE DIFICULTAD (modificables sin tocar las reglas).
 * No prometen porcentajes de victoria: hay que medirlos jugando.
 */
import type { Difficulty, DifficultySettings } from './types';

export const DIFFICULTY_SETTINGS: Record<Difficulty, DifficultySettings> = {
  EASY: {
    memoryRounds: 1,
    noise: 0.55,
    profileWeights: { IMPULSIVE: 1, CONSERVATIVE: 1, UNPREDICTABLE: 2 },
    readDeclarations: false,
    contextualPatterns: false,
    antiPattern: false,
    randomDeclaration: 0.6,
  },
  NORMAL: {
    memoryRounds: Infinity,
    noise: 0.25,
    profileWeights: { IMPULSIVE: 2, CONSERVATIVE: 2, UNPREDICTABLE: 1 },
    readDeclarations: true,
    contextualPatterns: false,
    antiPattern: false,
    randomDeclaration: 0.2,
  },
  HARD: {
    memoryRounds: 5,
    noise: 0.1,
    profileWeights: { IMPULSIVE: 1, CONSERVATIVE: 2, UNPREDICTABLE: 1 },
    readDeclarations: true,
    contextualPatterns: true,
    antiPattern: true,
    randomDeclaration: 0.1,
  },
};

/** Retraso con el que el bot confirma cada fase (ms). Siempre dentro del límite. */
export const BOT_CONFIRM_DELAY_MS = {
  DECLARATION: [700, 2600],
  FEINT: [500, 2200],
  FINAL_DECISION: [300, 1500],
} as const;
