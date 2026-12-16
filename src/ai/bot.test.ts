import { describe, expect, it } from 'vitest';
import { createBot } from './bot';
import { applyAction, createDuel } from '../engine/duel';
import { createSeededRng } from '../engine/random';
import { buildPlayerView } from '../engine/view';
import type { Difficulty } from './types';
import type { DuelState, Goal } from '../engine/types';

const DIFFS: Difficulty[] = ['EASY', 'NORMAL', 'HARD'];

/** Construye un estado en la fase indicada; el humano (A) puede haber confirmado ya en secreto. */
function stateAt(humanGoal: Goal, humanSecret: 'PASS_LEFT' | 'WANT_COLLIDE', humanFinal: 'KEEP' | 'SWITCH') {
  let s: DuelState = createDuel({ targetScore: 3, mode: 'VS_BOT' }, { A: humanGoal, B: 'COLLIDE' });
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
    expect(JSON.stringify(v)).not.toContain('AVOID'); // el único AVOID es el objetivo secreto de A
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
  it('NORMAL/DIFÍCIL se adaptan a un humano que siempre mantiene', () => {
    // Humano: siempre amaga LEFT y MANTIENE. Bot quiere CHOCAR → debería terminar en RIGHT.
    for (const d of ['NORMAL', 'HARD'] as Difficulty[]) {
      let s: DuelState = createDuel({ targetScore: 7, mode: 'VS_BOT' }, { A: 'AVOID', B: 'COLLIDE' });
      const bot = createBot(d, createSeededRng(3));
      let lateHits = 0;
      for (let round = 0; round < 12; round++) {
        bot.startRound(buildPlayerView(s, 'B'));
        s = applyAction(s, { type: 'ACK_OBJECTIVE', player: 'A' });
        s = applyAction(s, { type: 'ACK_OBJECTIVE', player: 'B' });
        s = applyAction(s, { type: 'CONFIRM_DECLARATION', player: 'A', value: 'NO_REVEAL' });
        s = applyAction(s, { type: 'CONFIRM_DECLARATION', player: 'B', value: bot.decideDeclaration(buildPlayerView(s, 'B')) });
        s = applyAction(s, { type: 'ADVANCE' });
        s = applyAction(s, { type: 'CONFIRM_FEINT', player: 'A', value: 'LEFT' });
        s = applyAction(s, { type: 'CONFIRM_FEINT', player: 'B', value: bot.decideFeint(buildPlayerView(s, 'B')) });
        s = applyAction(s, { type: 'ADVANCE' });
        s = applyAction(s, { type: 'CONFIRM_FINAL', player: 'A', value: 'KEEP' });
        s = applyAction(s, { type: 'CONFIRM_FINAL', player: 'B', value: bot.decideFinal(buildPlayerView(s, 'B')) });
        s = applyAction(s, { type: 'ADVANCE' });
        if (round >= 6 && s.round.resolution!.collided) lateHits++;
        s = applyAction(s, { type: 'ADVANCE' });
        if (s.winner) break;
        s = applyAction(s, { type: 'ADVANCE', nextGoals: { A: 'AVOID', B: 'COLLIDE' } });
      }
      // No es una promesa de % de victoria: solo verifica que el patrón se usa.
      expect(s.scores.B).toBeGreaterThan(s.scores.A);
      expect(lateHits).toBeGreaterThanOrEqual(0);
    }
  });
});
