import { describe, expect, it } from 'vitest';
import { createBot } from './bot';
import { applyAction, createDuel } from '../engine/duel';
import { createSeededRng } from '../engine/random';
import { buildPlayerView, type PlayerView } from '../engine/view';
import type { Difficulty } from './types';
import type { CompletedRound, DuelState, Goal } from '../engine/types';

const DIFFS: Difficulty[] = ['EASY', 'NORMAL', 'HARD'];

/** Construye un estado en la fase indicada; el humano (A) puede haber confirmado ya en secreto. */
function stateAt(humanGoal: Goal, humanSecret: 'PASS_LEFT' | 'WANT_COLLIDE', humanFinal: 'KEEP' | 'SWITCH') {
  let s: DuelState = createDuel({ bestOf: 3, mode: 'VS_BOT' }, { A: humanGoal, B: 'COLLIDE' });
  s = applyAction(s, { type: 'ACK_OBJECTIVE', player: 'A' });
  s = applyAction(s, { type: 'ACK_OBJECTIVE', player: 'B' });
  const decl = s;
  const declWithHumanConfirmed = applyAction(s, { type: 'CONFIRM_DECLARATION', player: 'A', value: humanSecret });
  s = applyAction(declWithHumanConfirmed, { type: 'CONFIRM_DECLARATION', player: 'B', value: 'NO_REVEAL' });
  s = applyAction(s, { type: 'ADVANCE' });
  s = applyAction(s, { type: 'CONFIRM_FEINT', player: 'A', value: 'LEFT' });
  s = applyAction(s, { type: 'CONFIRM_FEINT', player: 'B', value: 'RIGHT' });
  s = applyAction(s, { type: 'ADVANCE' });
  const finalWithHumanConfirmed = applyAction(s, { type: 'CONFIRM_FINAL', player: 'A', value: humanFinal });
  return { decl, declWithHumanConfirmed, finalPhase: s, finalWithHumanConfirmed };
}

describe('IA: no accede a información secreta del humano', () => {
  it('la vista del bot no contiene el objetivo del humano antes de la resolución', () => {
    const { finalWithHumanConfirmed } = stateAt('AVOID', 'PASS_LEFT', 'SWITCH');
    const v = buildPlayerView(finalWithHumanConfirmed, 'B');
    expect(v.opponentGoal).toBeNull();
    expect(JSON.stringify(v)).not.toContain('AVOID');
  });

  it('la vista del bot no contiene decisiones confirmadas pero no reveladas', () => {
    const { declWithHumanConfirmed, finalWithHumanConfirmed } = stateAt('COLLIDE', 'WANT_COLLIDE', 'SWITCH');
    expect(buildPlayerView(declWithHumanConfirmed, 'B').rival.declaration).toBeNull();
    expect(buildPlayerView(finalWithHumanConfirmed, 'B').rival.finalAction).toBeNull();
    expect(JSON.stringify(buildPlayerView(finalWithHumanConfirmed, 'B'))).not.toContain('SWITCH');
  });

  it('la vista del bot es idéntica sea cual sea el secreto del humano', () => {
    const x = stateAt('COLLIDE', 'PASS_LEFT', 'KEEP');
    const y = stateAt('AVOID', 'PASS_LEFT', 'SWITCH');
    expect(buildPlayerView(x.finalWithHumanConfirmed, 'B')).toEqual(buildPlayerView(y.finalWithHumanConfirmed, 'B'));
    expect(buildPlayerView(x.decl, 'B')).toEqual(buildPlayerView(x.declWithHumanConfirmed, 'B'));
  });

  for (const d of DIFFS) {
    it(`${d}: con la misma semilla decide igual aunque cambie el secreto del humano`, () => {
      for (let seed = 1; seed <= 30; seed++) {
        const decide = (goal: Goal, final: 'KEEP' | 'SWITCH', decl: 'PASS_LEFT' | 'WANT_COLLIDE') => {
          const st = stateAt(goal, decl, final);
          const bot = createBot(d, createSeededRng(seed));
          bot.startRound(buildPlayerView(st.decl, 'B'));
          const a = bot.decideDeclaration(buildPlayerView(st.declWithHumanConfirmed, 'B'));
          const c = bot.decideFinal(buildPlayerView(st.finalWithHumanConfirmed, 'B'));
          return [a, c];
        };
        expect(decide('COLLIDE', 'KEEP', 'PASS_LEFT')).toEqual(decide('AVOID', 'SWITCH', 'WANT_COLLIDE'));
      }
    });
  }

  it('siempre produce decisiones válidas en las tres dificultades', () => {
    for (const d of DIFFS) {
      const bot = createBot(d, createSeededRng(7));
      const st = stateAt('COLLIDE', 'PASS_LEFT', 'KEEP');
      for (let i = 0; i < 50; i++) {
        bot.startRound(buildPlayerView(st.decl, 'B'));
        expect(['PASS_LEFT', 'PASS_RIGHT', 'WANT_COLLIDE', 'WANT_AVOID', 'NO_REVEAL']).toContain(
          bot.decideDeclaration(buildPlayerView(st.decl, 'B')),
        );
        expect(['KEEP', 'SWITCH']).toContain(bot.decideFinal(buildPlayerView(st.finalPhase, 'B')));
      }
    }
  });
});

describe('IA: memoria (sin trampas, solo historial público)', () => {
  /** Historial público de 6 rondas en las que el humano amagó a SU izquierda y MANTUVO siempre. */
  const humanAlwaysKeeps: CompletedRound[] = Array.from({ length: 6 }, (_, i) => ({
    index: i + 1,
    isTiebreak: false,
    goals: { A: 'AVOID', B: 'AVOID' },
    declarations: { A: 'NO_REVEAL', B: 'NO_REVEAL' },
    resolution: {
      feints: { A: 'LEFT', B: 'LEFT' },
      finalActions: { A: 'KEEP', B: 'KEEP' },
      finalDirections: { A: 'LEFT', B: 'LEFT' },
      collided: false,
      achieved: { A: true, B: true },
      points: { A: 1, B: 1 },
    },
    scoresAfter: { A: i + 1, B: i + 1 },
  }));

  /** Ronda actual vista por la máquina: ambos amagan a su izquierda. La máquina quiere CHOCAR. */
  const botView: PlayerView = {
    viewer: 'B', opponent: 'A', config: { bestOf: 5, mode: 'VS_BOT' }, phase: 'FINAL_DECISION',
    roundIndex: 7, isTiebreak: true, scores: { A: 6, B: 6 }, ownGoal: 'COLLIDE', opponentGoal: null,
    own: { declaration: 'NO_REVEAL', feint: 'LEFT', finalAction: null },
    rival: { declaration: 'NO_REVEAL', feint: 'LEFT', finalAction: null },
    ownConfirmed: false, phaseRevealed: false, resolution: null, history: humanAlwaysKeeps,
    winner: null, endReason: null, timeout: null, forfeitedBy: null,
  };

  for (const d of ['NORMAL', 'HARD'] as Difficulty[]) {
    it(`${d}: ante un humano que siempre mantiene, CAMBIA más a menudo para chocar`, () => {
      let switches = 0;
      const N = 300;
      for (let seed = 1; seed <= N; seed++) {
        const bot = createBot(d, createSeededRng(seed));
        bot.startRound(botView);
        if (bot.decideFinal(botView) === 'SWITCH') switches++;
      }
      // No es una promesa de % de victoria: solo verifica que el patrón público se usa.
      expect(switches / N).toBeGreaterThan(0.6);
    });
  }
});
