/**
 * GEOMETRÍA Y CÁMARA
 * ------------------
 * Separa cuatro conceptos:
 *  1. Dirección lógica   → 'LEFT' | 'RIGHT' relativa al personaje (motor de reglas).
 *  2. Posición física    → carril en el MUNDO: x = -1 (oeste) o +1 (este).
 *  3. Orientación cámara → la cámara se coloca detrás del jugador que mira la pantalla.
 *  4. Coordenada visual  → -1 = mitad izquierda de la pantalla, +1 = mitad derecha.
 *
 * Convención del mundo:
 *  - El jugador A camina hacia el NORTE. Su derecha es el ESTE (+1).
 *  - El jugador B camina hacia el SUR.   Su derecha es el OESTE (-1).
 *
 * Nunca se "invierten imágenes" para resolver la geometría: se calcula aquí.
 */
import type { Direction, PlayerId } from '../engine/types';

export type WorldLane = -1 | 1;
export type ScreenSide = -1 | 1;

/** Posición física (carril del mundo) a la que lleva una dirección lógica. */
export function worldLane(player: PlayerId, dir: Direction): WorldLane {
  const eastIsRight = player === 'A';
  if (dir === 'RIGHT') return eastIsRight ? 1 : -1;
  return eastIsRight ? -1 : 1;
}

/** Cámara detrás del jugador `viewer`: convierte un carril del mundo en lado de pantalla. */
export function worldToScreen(viewer: PlayerId, lane: WorldLane): ScreenSide {
  return (viewer === 'A' ? lane : -lane) as ScreenSide;
}

/** Atajo: lado de pantalla al que se desplaza `subject` cuando va hacia `dir`, visto por `viewer`. */
export function screenSide(viewer: PlayerId, subject: PlayerId, dir: Direction): ScreenSide {
  return worldToScreen(viewer, worldLane(subject, dir));
}

/** Choque FÍSICO: ambos terminan en el mismo carril del mundo. Sirve para verificar la tabla lógica. */
export function physicallyCollide(dirA: Direction, dirB: Direction): boolean {
  return worldLane('A', dirA) === worldLane('B', dirB);
}

/** ¿Está este personaje de espaldas a la cámara? (el propio siempre lo está). */
export function facesAwayFromCamera(viewer: PlayerId, subject: PlayerId): boolean {
  return viewer === subject;
}
