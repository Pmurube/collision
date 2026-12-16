export type RuleErrorCode =
  | 'INVALID_PHASE'
  | 'ALREADY_CONFIRMED'
  | 'ALREADY_ACKNOWLEDGED'
  | 'PHASE_NOT_REVEALED'
  | 'PHASE_ALREADY_REVEALED'
  | 'MISSING_NEXT_GOALS'
  | 'DUEL_FINISHED'
  | 'INVALID_VALUE';

/** Error de reglas: se lanza ante cualquier transición o acción no permitida. */
export class RuleError extends Error {
  constructor(public readonly code: RuleErrorCode, message?: string) {
    super(message ? `${code}: ${message}` : code);
    this.name = 'RuleError';
  }
}
