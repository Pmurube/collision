/**
 * TIPOS DEL MOTOR DE REGLAS DE COLLISION
 * --------------------------------------
 * Este archivo NO depende de React, de la interfaz ni de los gráficos.
 * Todas las direcciones son LÓGICAS y RELATIVAS al propio personaje.
 */

export type PlayerId = 'A' | 'B';
export const PLAYERS: readonly PlayerId[] = ['A', 'B'] as const;

/** Dirección relativa: "hacia MI izquierda" / "hacia MI derecha". */
export type Direction = 'LEFT' | 'RIGHT';
export const DIRECTIONS: readonly Direction[] = ['LEFT', 'RIGHT'] as const;

/** Objetivo secreto de cada ronda. */
export type Goal = 'COLLIDE' | 'AVOID';

/** Decisión del último segundo. */
export type FinalAction = 'KEEP' | 'SWITCH';
export const FINAL_ACTIONS: readonly FinalAction[] = ['KEEP', 'SWITCH'] as const;

/** Los cinco mensajes de la fase de declaración. */
export type Declaration =
  | 'PASS_LEFT' // "Pasaré por mi izquierda"
  | 'PASS_RIGHT' // "Pasaré por mi derecha"
  | 'WANT_COLLIDE' // "Quiero chocarme contigo"
  | 'WANT_AVOID' // "No quiero chocarme contigo"
  | 'NO_REVEAL'; // "No pienso revelar mi estrategia"
export const DECLARATIONS: readonly Declaration[] = [
  'PASS_LEFT',
  'PASS_RIGHT',
  'WANT_COLLIDE',
  'WANT_AVOID',
  'NO_REVEAL',
] as const;

export type Phase =
  | 'OBJECTIVE'
  | 'DECLARATION'
  | 'FEINT'
  | 'FINAL_DECISION'
  | 'RESOLUTION'
  | 'ROUND_RESULT'
  | 'DUEL_RESULT';

export type TimedPhase = 'DECLARATION' | 'FEINT' | 'FINAL_DECISION';
export const TIMED_PHASES: readonly TimedPhase[] = ['DECLARATION', 'FEINT', 'FINAL_DECISION'] as const;

/** Formato del duelo: al mejor de 3 o de 5 rondas. */
export type BestOf = 3 | 5;
export const BEST_OF_OPTIONS: readonly BestOf[] = [3, 5] as const;

export type PerPlayer<T> = Record<PlayerId, T>;

export type DuelMode = 'VS_BOT' | 'ONLINE';

export interface DuelConfig {
  bestOf: BestOf;
  mode: DuelMode;
}

export interface RoundResolution {
  feints: PerPlayer<Direction>;
  finalActions: PerPlayer<FinalAction>;
  finalDirections: PerPlayer<Direction>;
  collided: boolean;
  achieved: PerPlayer<boolean>;
  points: PerPlayer<0 | 1>;
}

export interface RoundState {
  /** Número de ronda (empieza en 1). */
  index: number;
  isTiebreak: boolean;
  /** SECRETO: nunca se envía al rival antes de la resolución. */
  goals: PerPlayer<Goal>;
  objectiveAck: PerPlayer<boolean>;
  /** Valores CONFIRMADOS (bloqueados). Las selecciones sin confirmar no existen en el motor. */
  declarations: Partial<PerPlayer<Declaration>>;
  feints: Partial<PerPlayer<Direction>>;
  finalActions: Partial<PerPlayer<FinalAction>>;
  /** true cuando ambos han confirmado y la fase se ha revelado. */
  revealed: Record<TimedPhase, boolean>;
  resolution: RoundResolution | null;
}

/** Ronda terminada: toda su información ya es pública. */
export interface CompletedRound {
  index: number;
  isTiebreak: boolean;
  goals: PerPlayer<Goal>;
  declarations: PerPlayer<Declaration>;
  resolution: RoundResolution;
  scoresAfter: PerPlayer<number>;
}

export type DuelEndReason = 'SCORE' | 'TIMEOUT' | 'FORFEIT';

export interface DuelState {
  config: DuelConfig;
  phase: Phase;
  scores: PerPlayer<number>;
  round: RoundState;
  history: CompletedRound[];
  winner: PlayerId | null;
  endReason: DuelEndReason | null;
  /** Jugador que agotó el tiempo y en qué fase. */
  timeout: { player: PlayerId; phase: TimedPhase } | null;
  /** Jugador que abandonó el duelo. */
  forfeitedBy: PlayerId | null;
}

export type DuelAction =
  | { type: 'ACK_OBJECTIVE'; player: PlayerId }
  | { type: 'CONFIRM_DECLARATION'; player: PlayerId; value: Declaration }
  | { type: 'CONFIRM_FEINT'; player: PlayerId; value: Direction }
  | { type: 'CONFIRM_FINAL'; player: PlayerId; value: FinalAction }
  /** Cierra una fase ya revelada o una pantalla de resultado. En ROUND_RESULT necesita nextGoals si el duelo continúa. */
  | { type: 'ADVANCE'; nextGoals?: PerPlayer<Goal> }
  | { type: 'TIMEOUT'; player: PlayerId; phase: TimedPhase }
  /** El jugador abandona: pierde el duelo. */
  | { type: 'FORFEIT'; player: PlayerId };

export const otherPlayer = (p: PlayerId): PlayerId => (p === 'A' ? 'B' : 'A');
