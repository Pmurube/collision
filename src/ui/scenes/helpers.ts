import { screenSide } from '../../animation/camera';
import type { Direction } from '../../engine/types';
import type { PlayerView } from '../../engine/view';
import type { CharacterPose } from '../../assets/registry';
import { CHARACTER_FOR_PLAYER } from '../../content/characters';

export const ownChar = (v: PlayerView) => CHARACTER_FOR_PLAYER[v.viewer];
export const rivalChar = (v: PlayerView) => CHARACTER_FOR_PLAYER[v.opponent];

/** Lado de pantalla del personaje propio / rival para una dirección lógica. */
export const ownSide = (v: PlayerView, d: Direction) => screenSide(v.viewer, v.viewer, d);
export const rivalSide = (v: PlayerView, d: Direction) => screenSide(v.viewer, v.opponent, d);

export const ownFeintPose = (d: Direction): CharacterPose => (d === 'LEFT' ? 'back_feint_left' : 'back_feint_right');
export const rivalFeintPose = (d: Direction): CharacterPose => (d === 'LEFT' ? 'front_feint_left' : 'front_feint_right');

export const arrowFor = (side: number) => (side < 0 ? '⬅' : '➡');
