/**
 * MARCADOR DE POSICIÓN para el futuro modo online.
 * No está implementado en este prototipo (no hay Supabase ni red).
 * Debe implementar la interfaz MatchController sin cambiar el motor de reglas.
 */
import type { MatchController } from '../../game/MatchController';

export const ONLINE_AVAILABLE = false;

export function createRemoteMatchController(): MatchController {
  throw new Error('El modo online todavía no está disponible (Próximamente).');
}
