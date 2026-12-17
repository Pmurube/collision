/**
 * CATÁLOGO DE FRASES DRAMÁTICAS (editable).
 * - El texto que VE el jugador está en src/i18n/locales/*.json → "phrases.<id>".
 * - La VOZ siempre es japonesa: guion en `ja` (lo que debe grabar el actor).
 * - Audio: public/assets/audio/voice/<personaje>/<id>.mp3 (o .ogg/.m4a/.wav).
 * - `context` decide CUÁNDO puede salir: nunca contradice lo sucedido.
 * - Los subtítulos se muestran SIEMPRE en la zona de animación, nunca en el panel de acciones.
 */
export type PhraseContext =
  | 'intro'
  | 'objective_collide'
  | 'objective_avoid'
  | 'declaration'
  | 'feint'
  | 'final'
  | 'switch'
  | 'keep'
  | 'collision'
  | 'dodge'
  | 'victory'
  | 'defeat'
  | 'timeout';

export interface Phrase {
  id: string;
  context: PhraseContext;
  /** Guion japonés para la voz. */
  ja: string;
  /** Duración orientativa de la locución (segundos). */
  seconds: number;
}

export const PHRASES: Phrase[] = [
  { id: 'intro_1', context: 'intro', ja: 'お前が…俺に向かって歩いてくる者か…', seconds: 2.5 },
  { id: 'intro_2', context: 'intro', ja: 'この歩道は、二人には狭すぎる。', seconds: 2.2 },
  { id: 'intro_3', context: 'intro', ja: 'この交差を、俺は一生待っていた。', seconds: 2.3 },

  { id: 'obj_collide_1', context: 'objective_collide', ja: '何が起ころうと、我らの道は交わらねばならない。', seconds: 3 },
  { id: 'obj_collide_2', context: 'objective_collide', ja: 'この邂逅は星に…そして歩道に刻まれている。', seconds: 3 },
  { id: 'obj_collide_3', context: 'objective_collide', ja: '俺の肩が、お前の肩を求めている。', seconds: 2.2 },
  { id: 'obj_avoid_1', context: 'objective_avoid', ja: '我らの運命は決して交わってはならない。', seconds: 2.8 },
  { id: 'obj_avoid_2', context: 'objective_avoid', ja: '触れることも、目を合わせることも許されない。', seconds: 2.8 },
  { id: 'obj_avoid_3', context: 'objective_avoid', ja: '桜の間を吹き抜ける風のように、この道を抜けてみせる。', seconds: 3.2 },

  { id: 'decl_pass_left', context: 'declaration', ja: '俺は左を通る。', seconds: 1.3 },
  { id: 'decl_pass_right', context: 'declaration', ja: '俺は右を通る。', seconds: 1.3 },
  { id: 'decl_want_collide', context: 'declaration', ja: 'お前とぶつかりたい。', seconds: 1.5 },
  { id: 'decl_want_avoid', context: 'declaration', ja: 'お前とはぶつかりたくない。', seconds: 1.7 },
  { id: 'decl_no_reveal', context: 'declaration', ja: '俺の戦略は明かさない。', seconds: 1.7 },

  { id: 'feint_1', context: 'feint', ja: '最初の一歩から、すでに罠だ！', seconds: 1.8 },
  { id: 'feint_2', context: 'feint', ja: '見えたか？今の一歩には三つの意図がある。', seconds: 2.6 },
  { id: 'feint_3', context: 'feint', ja: '俺のフェイントにアスファルトが震える。', seconds: 2.4 },

  { id: 'final_1', context: 'final', ja: 'お前の動きはすべて見切った！', seconds: 1.8 },
  { id: 'final_2', context: 'final', ja: '俺の戦略からは逃れられない！', seconds: 1.8 },
  { id: 'final_3', context: 'final', ja: 'この一秒は永遠に続く。', seconds: 1.8 },

  { id: 'switch_1', context: 'switch', ja: '龍の歩法・転換！', seconds: 1.4 },
  { id: 'switch_2', context: 'switch', ja: '真の道は、もう一方だ！', seconds: 1.6 },
  { id: 'switch_3', context: 'switch', ja: '斬風転身！', seconds: 1.2 },
  { id: 'keep_1', context: 'keep', ja: '我が道はただ一つ。', seconds: 1.5 },
  { id: 'keep_2', context: 'keep', ja: '真の戦士は迷わない。', seconds: 1.5 },
  { id: 'keep_3', context: 'keep', ja: '運命へ真っすぐ進むのみ。', seconds: 1.7 },

  { id: 'collision_1', context: 'collision', ja: '肩と肩が、運命を封じた！', seconds: 1.8 },
  { id: 'collision_2', context: 'collision', ja: '衝撃が街全体を揺るがした！', seconds: 1.9 },
  { id: 'collision_3', context: 'collision', ja: '避けられぬ…運命だった。', seconds: 1.9 },
  { id: 'dodge_1', context: 'dodge', ja: 'かすりもしなかったな。', seconds: 1.5 },
  { id: 'dodge_2', context: 'dodge', ja: '二つの魂、二つの道。', seconds: 1.6 },
  { id: 'dodge_3', context: 'dodge', ja: '二つの彗星のようにすれ違った。', seconds: 2 },

  { id: 'victory_1', context: 'victory', ja: 'この歩道は、今や俺のものだ。', seconds: 2 },
  { id: 'victory_2', context: 'victory', ja: 'すべて計画通りだ。', seconds: 1.4 },
  { id: 'victory_3', context: 'victory', ja: 'お前とすれ違った者の名を覚えておけ。', seconds: 2.4 },
  { id: 'defeat_1', context: 'defeat', ja: '馬鹿な…俺の歩みを読んだというのか…', seconds: 2.5 },
  { id: 'defeat_2', context: 'defeat', ja: 'この道に…拒まれた…', seconds: 1.9 },
  { id: 'defeat_3', context: 'defeat', ja: 'また歩き出す。そして次こそは…', seconds: 2.3 },
  { id: 'timeout_1', context: 'timeout', ja: '迷った…そして運命は俺を置いていった。', seconds: 2.6 },
];

export const DECLARATION_PHRASE: Record<string, string> = {
  PASS_LEFT: 'decl_pass_left',
  PASS_RIGHT: 'decl_pass_right',
  WANT_COLLIDE: 'decl_want_collide',
  WANT_AVOID: 'decl_want_avoid',
  NO_REVEAL: 'decl_no_reveal',
};

export function phrasesFor(context: PhraseContext): Phrase[] {
  return PHRASES.filter((p) => p.context === context);
}

/** Frase aleatoria de un contexto (Math.random: es solo narrativa, no afecta a las reglas). */
export function randomPhrase(context: PhraseContext, random: () => number = Math.random): Phrase {
  const list = phrasesFor(context);
  return list[Math.floor(random() * list.length) % list.length];
}
