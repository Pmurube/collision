/**
 * CONTRATO ENTRE LA INTERFAZ Y "QUIEN GESTIONA LA PARTIDA".
 *
 * - Hoy: LocalMatchController (motor + bot + temporizadores en el navegador).
 * - Mañana: RemoteMatchController (Supabase / servidor autoritativo) con la MISMA interfaz.
 * La interfaz solo conoce esta interfaz y la PlayerView: nunca el estado completo.
 */
import type { Declaration, Direction, FinalAction, TimedPhase } from '../engine/types';
import type { PlayerView } from '../engine/view';

export interface PhaseTiming {
  phase: TimedPhase;
  /** Momento (ms, reloj del controlador) en el que se agota el tiempo. */
  deadline: number;
  durationMs: number;
}

export interface MatchSnapshot {
  view: PlayerView;
  timing: PhaseTiming | null;
  /** Último error de reglas (acción rechazada). Solo informativo. */
  lastError: string | null;
}

export interface MatchController {
  getSnapshot(): MatchSnapshot;
  subscribe(listener: () => void): () => void;
  now(): number;
  acknowledgeObjective(): void;
  confirmDeclaration(value: Declaration): boolean;
  confirmFeint(value: Direction): boolean;
  confirmFinal(value: FinalAction): boolean;
  /** Pide pasar a la siguiente fase tras las animaciones de revelación/resultado. */
  advance(): void;
  /** El jugador abandona el duelo (cuenta como derrota). */
  forfeit(): boolean;
  dispose(): void;
}
