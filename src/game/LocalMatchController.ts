/**
 * CONTROLADOR LOCAL: persona (A) contra máquina (B).
 * Tiene el estado completo del duelo, pero solo expone la vista del humano.
 * El bot recibe únicamente la vista de B.
 */
import { createBot } from '../ai/bot';
import { BOT_CONFIRM_DELAY_MS } from '../ai/config';
import type { BotBrain, Difficulty } from '../ai/types';
import { applyAction, createDuel, isTimedPhase, needsNextGoals } from '../engine/duel';
import { RuleError } from '../engine/errors';
import { createSeededRng, randomSeed, type Rng } from '../engine/random';
import { drawGoals } from '../engine/rules';
import type { BestOf, Declaration, Direction, DuelAction, DuelState, FinalAction, TimedPhase } from '../engine/types';
import { buildPlayerView } from '../engine/view';
import type { MatchController, MatchSnapshot, PhaseTiming } from './MatchController';
import { browserScheduler, PHASE_TIME_LIMIT_MS, type Scheduler } from './timing';

export interface LocalMatchOptions {
  bestOf: BestOf;
  difficulty: Difficulty;
  /** Semilla para reproducir partidas (tests / ?seed= en la URL). */
  seed?: number;
  scheduler?: Scheduler;
  timeLimits?: Partial<Record<TimedPhase, number>>;
  /** Permite sustituir el bot (tests). */
  bot?: BotBrain;
}

const HUMAN = 'A' as const;
const BOT = 'B' as const;

export class LocalMatchController implements MatchController {
  private state: DuelState;
  private readonly goalRng: Rng;
  private readonly botRng: Rng;
  private readonly bot: BotBrain;
  private readonly scheduler: Scheduler;
  private readonly limits: Record<TimedPhase, number>;
  private listeners = new Set<() => void>();
  private timers: unknown[] = [];
  private timing: PhaseTiming | null = null;
  private lastError: string | null = null;
  private snapshot!: MatchSnapshot;
  private disposed = false;

  constructor(opts: LocalMatchOptions) {
    const seed = opts.seed ?? randomSeed();
    // Dos generadores independientes: los objetivos no dependen de lo que haga el bot.
    this.goalRng = createSeededRng(seed);
    this.botRng = createSeededRng(seed ^ 0x9e3779b9);
    this.scheduler = opts.scheduler ?? browserScheduler;
    this.limits = { ...PHASE_TIME_LIMIT_MS, ...opts.timeLimits };
    this.bot = opts.bot ?? createBot(opts.difficulty, this.botRng);
    this.state = createDuel({ bestOf: opts.bestOf, mode: 'VS_BOT' }, drawGoals(this.goalRng));
    this.onPhaseEntered();
    this.snapshot = this.buildSnapshot();
  }

  // ------------------------------------------------------------ API pública
  getSnapshot = (): MatchSnapshot => this.snapshot;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  now = (): number => this.scheduler.now();

  acknowledgeObjective(): void {
    this.dispatch({ type: 'ACK_OBJECTIVE', player: HUMAN });
  }

  confirmDeclaration(value: Declaration): boolean {
    return this.dispatch({ type: 'CONFIRM_DECLARATION', player: HUMAN, value });
  }

  confirmFeint(value: Direction): boolean {
    return this.dispatch({ type: 'CONFIRM_FEINT', player: HUMAN, value });
  }

  confirmFinal(value: FinalAction): boolean {
    return this.dispatch({ type: 'CONFIRM_FINAL', player: HUMAN, value });
  }

  advance(): void {
    const nextGoals = needsNextGoals(this.state) ? drawGoals(this.goalRng) : undefined;
    this.dispatch({ type: 'ADVANCE', nextGoals });
  }

  forfeit(): boolean {
    return this.dispatch({ type: 'FORFEIT', player: HUMAN });
  }

  dispose(): void {
    this.disposed = true;
    this.clearTimers();
    this.listeners.clear();
  }

  /** Solo para tests y depuración: NO usar desde la interfaz. */
  debugFullState(): DuelState {
    return this.state;
  }

  // ------------------------------------------------------------ interno
  private dispatch(action: DuelAction): boolean {
    if (this.disposed) return false;
    const before = this.state;
    try {
      this.state = applyAction(this.state, action);
      this.lastError = null;
    } catch (e) {
      if (e instanceof RuleError) {
        this.lastError = e.code;
        this.emit();
        return false;
      }
      throw e;
    }
    const phaseChanged = before.phase !== this.state.phase || before.round.index !== this.state.round.index;
    if (phaseChanged) {
      this.onPhaseEntered();
    } else if (isTimedPhase(this.state.phase) && this.state.round.revealed[this.state.phase]) {
      // Ambos han confirmado: se paran los relojes de esta fase.
      this.clearTimers();
      this.timing = null;
    }
    this.emit();
    return true;
  }

  private onPhaseEntered(): void {
    this.clearTimers();
    this.timing = null;
    const phase = this.state.phase;

    if (phase === 'OBJECTIVE') {
      this.bot.startRound(buildPlayerView(this.state, BOT));
      // La máquina recibe su objetivo sin mostrarlo y lo "lee" al instante.
      this.state = applyAction(this.state, { type: 'ACK_OBJECTIVE', player: BOT });
      return;
    }
    if (isTimedPhase(phase)) this.startTimedPhase(phase);
  }

  private startTimedPhase(phase: TimedPhase): void {
    const duration = this.limits[phase];
    const now = this.scheduler.now();
    this.timing = { phase, deadline: now + duration, durationMs: duration };

    // Temporizador del humano: si no confirma, pierde el duelo por inactividad.
    this.timers.push(
      this.scheduler.setTimeout(() => {
        if (this.state.phase === phase && this.state.round.revealed[phase] === false && !this.humanConfirmed(phase)) {
          this.dispatch({ type: 'TIMEOUT', player: HUMAN, phase });
        }
      }, duration),
    );

    // La máquina siempre confirma dentro del límite.
    const [min, max] = BOT_CONFIRM_DELAY_MS[phase];
    const upper = Math.min(max, duration - 250);
    const lower = Math.min(min, upper);
    const delay = Math.round(lower + this.botRng.next() * (upper - lower));
    const roundIndex = this.state.round.index;
    this.timers.push(
      this.scheduler.setTimeout(() => {
        if (this.state.phase !== phase || this.state.round.index !== roundIndex) return;
        this.botConfirm(phase);
      }, Math.max(0, delay)),
    );
  }

  private botConfirm(phase: TimedPhase): void {
    const view = buildPlayerView(this.state, BOT); // ← única información disponible para el bot
    if (phase === 'DECLARATION') this.dispatch({ type: 'CONFIRM_DECLARATION', player: BOT, value: this.bot.decideDeclaration(view) });
    if (phase === 'FEINT') this.dispatch({ type: 'CONFIRM_FEINT', player: BOT, value: this.bot.decideFeint(view) });
    if (phase === 'FINAL_DECISION') this.dispatch({ type: 'CONFIRM_FINAL', player: BOT, value: this.bot.decideFinal(view) });
  }

  private humanConfirmed(phase: TimedPhase): boolean {
    const r = this.state.round;
    if (phase === 'DECLARATION') return r.declarations.A !== undefined;
    if (phase === 'FEINT') return r.feints.A !== undefined;
    return r.finalActions.A !== undefined;
  }

  private clearTimers(): void {
    for (const t of this.timers) this.scheduler.clearTimeout(t);
    this.timers = [];
  }

  private buildSnapshot(): MatchSnapshot {
    return { view: buildPlayerView(this.state, HUMAN), timing: this.timing, lastError: this.lastError };
  }

  private emit(): void {
    this.snapshot = this.buildSnapshot();
    for (const l of this.listeners) l();
  }
}
