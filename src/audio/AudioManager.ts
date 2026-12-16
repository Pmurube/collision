/**
 * Reproductor de audio con tres canales (música, efectos, voces), volumen y silencio.
 * - Solo intenta cargar archivos que EXISTEN (lista generada por el plugin de Vite) → sin errores 404.
 * - Si el navegador bloquea el audio o algo falla, se ignora: el juego nunca se detiene por el sonido.
 */
import { fileExists, assetBase } from '../assets/registry';
import { AUDIO_EXTENSIONS, MUSIC, SFX, voiceFile, type MusicId, type SfxId } from './catalog';
import type { Settings } from '../settings/settings';

type Volumes = Pick<Settings, 'master' | 'music' | 'sfx' | 'voice' | 'muted'>;

function resolveAudio(fileNoExt: string): string | null {
  for (const ext of AUDIO_EXTENSIONS) {
    if (fileExists(`${fileNoExt}.${ext}`)) return `${assetBase}${fileNoExt}.${ext}`;
  }
  return null;
}

const canPlay = () => typeof Audio !== 'undefined';

export class AudioManager {
  private volumes: Volumes = { master: 0.8, music: 0.6, sfx: 0.8, voice: 1, muted: false };
  private musicEl: HTMLAudioElement | null = null;
  private musicId: MusicId | null = null;
  private voiceEl: HTMLAudioElement | null = null;

  setVolumes(v: Volumes): void {
    this.volumes = { ...v };
    if (this.musicEl) this.musicEl.volume = this.level('music');
    if (this.voiceEl) this.voiceEl.volume = this.level('voice');
  }

  private level(channel: 'music' | 'sfx' | 'voice'): number {
    if (this.volumes.muted) return 0;
    return Math.max(0, Math.min(1, this.volumes.master * this.volumes[channel]));
  }

  private safePlay(el: HTMLAudioElement): void {
    try {
      const p = el.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch {
      /* ignorar */
    }
  }

  playMusic(id: MusicId): void {
    if (this.musicId === id) return;
    this.stopMusic();
    this.musicId = id;
    const url = resolveAudio(MUSIC[id].file);
    if (!url || !canPlay()) return;
    const el = new Audio(url);
    el.loop = !!MUSIC[id].loop;
    el.volume = this.level('music');
    el.addEventListener('error', () => {}, { once: true });
    this.musicEl = el;
    this.safePlay(el);
  }

  stopMusic(): void {
    if (this.musicEl) {
      try {
        this.musicEl.pause();
      } catch {
        /* ignorar */
      }
    }
    this.musicEl = null;
    this.musicId = null;
  }

  playSfx(id: SfxId): void {
    const url = resolveAudio(SFX[id].file);
    if (!url || !canPlay() || this.level('sfx') === 0) return;
    const el = new Audio(url);
    el.volume = this.level('sfx');
    this.safePlay(el);
  }

  /** Voz japonesa de un personaje. Devuelve true si existe el archivo. */
  playVoice(character: string, phraseId: string): boolean {
    const url = resolveAudio(voiceFile(character, phraseId));
    if (!url || !canPlay()) return false;
    if (this.voiceEl) {
      try {
        this.voiceEl.pause();
      } catch {
        /* ignorar */
      }
    }
    const el = new Audio(url);
    el.volume = this.level('voice');
    this.voiceEl = el;
    this.safePlay(el);
    return true;
  }
}

export const audio = new AudioManager();
