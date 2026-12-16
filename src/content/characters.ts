import type { PlayerId } from '../engine/types';

/** Personajes disponibles (cada uno tiene su carpeta en public/assets/characters/<id>/ y voice/<id>/). */
export type CharacterKey = 'red' | 'blue';

/** En el prototipo: humano = rojo, máquina = azul. En online, cada jugador tendrá su personaje. */
export const CHARACTER_FOR_PLAYER: Record<PlayerId, CharacterKey> = { A: 'red', B: 'blue' };

export const CHARACTER_COLOR: Record<CharacterKey, string> = { red: '#e63946', blue: '#2f6fdb' };
