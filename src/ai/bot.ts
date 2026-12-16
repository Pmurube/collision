/**
 * BOT LOCAL DE COLLISION
 * ----------------------
 * Algoritmos sencillos, configurables y verificables. Sin IA generativa.
 *
 * RESTRICCIÓN FUNDAMENTAL: el bot solo recibe `PlayerView` (vista del jugador B).
 * Esa vista no contiene el objetivo secreto del humano ni ninguna decisión sin revelar.
 * Hay tests que lo comprueban (src/ai/bot.test.ts).
 */
import { actionToReach, collides, oppositeDirection } from '../engine/rules';
import { chance, pick, weightedPick } from '../engine/random';
import { DECLARATIONS, DIRECTIONS, type Declaration, type Direction, type FinalAction } from '../engine/types';
import type { PlayerView } from '../engine/view';
import {
  declaredDirection,
  feintHonesty,
  finalHonesty,
  goalHonesty,
  recent,
  smoothed,
  switchRate,
} from './analysis';
import { DIFFICULTY_SETTINGS } from './config';
import type { BotBrain, BotProfile, Difficulty, Rng } from './types';

const clamp01 = (x: number) => Math.min(0.95, Math.max(0.05, x));

export class LocalBot implements BotBrain {
  private profile: BotProfile | null = null;
  private plannedFeint: Direction = 'LEFT';
  private profileHistory: BotProfile[] = [];
  private actionHistory: FinalAction[] = [];
  private readonly settings;

  constructor(
    private readonly difficulty: Difficulty,
    private readonly rng: Rng,
  ) {
    this.settings = DIFFICULTY_SETTINGS[difficulty];
  }

  get debug() {
    return { profile: this.profile, difficulty: this.difficulty };
  }

  startRound(_view: PlayerView): void {
    const weights = { ...this.settings.profileWeights };
    if (this.settings.antiPattern) {
      const [a, b] = this.profileHistory.slice(-2);
      if (a && a === b) weights[a] = 0; // no repetir el mismo perfil 3 veces seguidas
    }
    this.profile = weightedPick(this.rng, weights);
    this.profileHistory.push(this.profile);
    this.plannedFeint = pick(this.rng, DIRECTIONS);
  }

  private get currentProfile(): BotProfile {
    return this.profile ?? 'UNPREDICTABLE';
  }

  // ---------------------------------------------------------------- FASE 1
  decideDeclaration(view: PlayerView): Declaration {
    const rng = this.rng;
    if (chance(rng, this.settings.randomDeclaration)) return pick(rng, DECLARATIONS);

    const goalTruth: Declaration = view.ownGoal === 'COLLIDE' ? 'WANT_COLLIDE' : 'WANT_AVOID';
    const goalLie: Declaration = view.ownGoal === 'COLLIDE' ? 'WANT_AVOID' : 'WANT_COLLIDE';
    const dirTruth: Declaration = this.plannedFeint === 'LEFT' ? 'PASS_LEFT' : 'PASS_RIGHT';
    const dirLie: Declaration = this.plannedFeint === 'LEFT' ? 'PASS_RIGHT' : 'PASS_LEFT';

    switch (this.currentProfile) {
      case 'IMPULSIVE': // tiende a decir la verdad
        if (chance(rng, 0.7)) return chance(rng, 0.5) ? goalTruth : dirTruth;
        return chance(rng, 0.5) ? goalLie : dirLie;
      case 'CONSERVATIVE': // tiende a no revelar nada
        if (chance(rng, 0.55)) return 'NO_REVEAL';
        return chance(rng, 0.55) ? dirTruth : dirLie;
      case 'UNPREDICTABLE':
      default:
        return pick(rng, DECLARATIONS);
    }
  }

  // ---------------------------------------------------------------- FASE 2
  decideFeint(view: PlayerView): Direction {
    const rng = this.rng;
    const s = this.settings;
    const history = recent(view.history, s.memoryRounds);
    let feint = this.plannedFeint;

    const humanDeclared = view.rival.declaration ? declaredDirection(view.rival.declaration) : null;
    const ownDeclared = view.own.declaration ? declaredDirection(view.own.declaration) : null;

    if (s.readDeclarations && humanDeclared && this.currentProfile !== 'UNPREDICTABLE') {
      const honesty = smoothed(feintHonesty(history, view.opponent));
      const predictedHumanFeint = honesty >= 0.5 ? humanDeclared : oppositeDirection(humanDeclared);
      // Chocan si las direcciones relativas son distintas.
      const target = view.ownGoal === 'COLLIDE' ? oppositeDirection(predictedHumanFeint) : predictedHumanFeint;
      const keepsOwnWord = this.currentProfile === 'IMPULSIVE' && ownDeclared !== null && chance(rng, 0.6);
      if (!keepsOwnWord && chance(rng, 0.75)) feint = target;
    }

    if (this.currentProfile === 'UNPREDICTABLE' || chance(rng, s.noise * 0.5)) {
      feint = pick(rng, DIRECTIONS);
    }
    this.plannedFeint = feint;
    return feint;
  }

  // ---------------------------------------------------------------- FASE 3
  decideFinal(view: PlayerView): FinalAction {
    const rng = this.rng;
    const s = this.settings;
    const humanFeint = view.rival.feint;
    const botFeint = view.own.feint;
    if (!humanFeint || !botFeint) {
      // No debería ocurrir: sin amagos revelados decide al azar.
      return pick(rng, ['KEEP', 'SWITCH'] as const);
    }
    const history = recent(view.history, s.memoryRounds);
    const opp = view.opponent;

    // 1) Probabilidad de que el humano CAMBIE.
    let pSwitch: number;
    if (this.difficulty === 'EASY') {
      const last = history[history.length - 1];
      pSwitch = last ? (last.resolution.finalActions[opp] === 'SWITCH' ? 0.6 : 0.4) : 0.5;
    } else if (!s.contextualPatterns) {
      pSwitch = smoothed(switchRate(history, opp));
    } else {
      const feintsCollide = collides(humanFeint, botFeint);
      const ctx = smoothed(switchRate(history, opp, feintsCollide));
      const all = smoothed(switchRate(history, opp));
      pSwitch = 0.6 * ctx + 0.4 * all;

      // Estimación del objetivo humano a partir de su declaración y de su sinceridad pasada.
      let pHumanWantsCollide = 0.5;
      const d = view.rival.declaration;
      if (d === 'WANT_COLLIDE' || d === 'WANT_AVOID') {
        const g = smoothed(goalHonesty(history, opp));
        pHumanWantsCollide = d === 'WANT_COLLIDE' ? g : 1 - g;
      }
      // Si la situación actual ya le conviene, tenderá a MANTENER; si no, a CAMBIAR.
      const currentSuitsHuman = feintsCollide ? pHumanWantsCollide : 1 - pHumanWantsCollide;
      pSwitch += (0.5 - currentSuitsHuman) * 0.4;
    }
    pSwitch = clamp01(pSwitch);

    // 2) Probabilidad de que el humano termine en SU izquierda.
    let pHumanLeft = humanFeint === 'LEFT' ? 1 - pSwitch : pSwitch;

    // Compara declaraciones con movimientos finales anteriores.
    const declared = view.rival.declaration ? declaredDirection(view.rival.declaration) : null;
    if (s.readDeclarations && declared) {
      const rate = finalHonesty(history, opp);
      if (rate.total >= 2) {
        const fh = smoothed(rate);
        const pLeftByDecl = declared === 'LEFT' ? fh : 1 - fh;
        pHumanLeft = 0.6 * pHumanLeft + 0.4 * pLeftByDecl;
      }
    }
    pHumanLeft = clamp01(pHumanLeft);

    // 3) Elegir la dirección final que maximiza la probabilidad de cumplir el objetivo.
    //    Si el bot va a SU izquierda: chocan si el humano va a SU derecha.
    const successIfLeft = view.ownGoal === 'COLLIDE' ? 1 - pHumanLeft : pHumanLeft;
    const margin = Math.abs(successIfLeft - 0.5);
    let choice: Direction =
      margin < 0.001 ? pick(rng, DIRECTIONS) : successIfLeft > 0.5 ? 'LEFT' : 'RIGHT';

    let noise = s.noise;
    if (this.currentProfile === 'IMPULSIVE' && margin < 0.15) choice = botFeint; // se deja llevar: mantiene
    if (this.currentProfile === 'UNPREDICTABLE') noise = Math.min(0.9, noise + 0.2);

    let action = actionToReach(botFeint, choice);
    if (s.antiPattern && margin < 0.15) {
      const [a, b] = this.actionHistory.slice(-2);
      if (a && a === b && a === action) action = action === 'KEEP' ? 'SWITCH' : 'KEEP';
    }
    if (chance(rng, noise)) action = pick(rng, ['KEEP', 'SWITCH'] as const);

    this.actionHistory.push(action);
    return action;
  }
}

export function createBot(difficulty: Difficulty, rng: Rng): BotBrain {
  return new LocalBot(difficulty, rng);
}
