/**
 * REGISTRO CENTRALIZADO DE RECURSOS GRÁFICOS
 * ------------------------------------------
 * El juego NUNCA escribe rutas de imagen a mano: siempre pide un identificador (p. ej. 'char.red.back_neutral').
 *
 * Para sustituir un placeholder por la ilustración definitiva:
 *   1. Guarda el archivo con el MISMO nombre y otra extensión, en la misma carpeta:
 *        public/assets/characters/red/back_neutral.webp   (o .png / .jpg)
 *   2. Listo. El juego usa automáticamente .webp > .png > .jpg > .svg.
 * No hay que tocar código ni reglas. Ver ASSETS_NECESARIOS.md.
 */
import manifest from './asset-manifest.json';
import existingFiles from 'virtual:asset-files';
import type { CharacterKey } from '../content/characters';

export type AssetId = keyof typeof manifest;

export interface AssetInfo {
  path: string;
  width: number;
  height: number;
  anchor: string;
  transparent: boolean;
  label: string;
}

const PREFERRED_EXTENSIONS = ['webp', 'png', 'jpg', 'jpeg', 'svg'];
const existing = new Set(existingFiles);
const BASE = (import.meta.env?.BASE_URL ?? '/') + 'assets/';

export function assetInfo(id: AssetId): AssetInfo {
  return (manifest as Record<string, AssetInfo>)[id];
}

/** URL del recurso: la versión definitiva si existe, si no el placeholder. */
export function assetUrl(id: AssetId): string {
  const info = assetInfo(id);
  if (!info) return '';
  for (const ext of PREFERRED_EXTENSIONS) {
    const file = `${info.path}.${ext}`;
    if (existing.has(file)) return BASE + file;
  }
  return BASE + info.path + '.svg';
}

export type CharacterPose =
  | 'back_neutral'
  | 'back_walk'
  | 'back_feint_left'
  | 'back_feint_right'
  | 'back_switch'
  | 'front_neutral'
  | 'front_walk'
  | 'front_feint_left'
  | 'front_feint_right'
  | 'front_switch'
  | 'closeup'
  | 'eyes'
  | 'surprise'
  | 'victory'
  | 'defeat'
  | 'top';

export function characterAsset(character: CharacterKey, pose: CharacterPose): string {
  return assetUrl(`char.${character}.${pose}` as AssetId);
}

/** ¿Existe un archivo cualquiera dentro de /public/assets? (lo usa el sistema de audio). */
export function fileExists(relativePath: string): boolean {
  return existing.has(relativePath);
}

export const assetBase = BASE;
