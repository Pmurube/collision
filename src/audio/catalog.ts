/**
 * CATÁLOGO DE AUDIO (identificadores → archivos).
 * Los archivos van en public/assets/audio/... con el nombre indicado y extensión .mp3, .ogg, .m4a o .wav.
 * Si un archivo no existe, el juego sigue funcionando en silencio (sin errores).
 */
export type MusicId = 'mus_menu' | 'mus_tension' | 'mus_resolution' | 'mus_victory' | 'mus_defeat';

export type SfxId =
  | 'sfx_steps'
  | 'sfx_confirm'
  | 'sfx_countdown'
  | 'sfx_move'
  | 'sfx_switch'
  | 'sfx_collision'
  | 'sfx_dodge'
  | 'sfx_victory'
  | 'sfx_defeat'
  | 'sfx_reveal'
  | 'sfx_ui_tap';

export interface AudioEntry {
  file: string; // ruta relativa a public/assets/ sin extensión
  loop?: boolean;
  moment: string;
  duration: string;
}

export const MUSIC: Record<MusicId, AudioEntry> = {
  mus_menu: { file: 'audio/music/mus_menu', loop: true, moment: 'Portada y menús', duration: 'Bucle 60–90 s' },
  mus_tension: { file: 'audio/music/mus_tension', loop: true, moment: 'Fases 0–3 (destino, declaración, amago, último segundo)', duration: 'Bucle 45–60 s' },
  mus_resolution: { file: 'audio/music/mus_resolution', loop: false, moment: 'Fase 4 y resultado de ronda', duration: '6–10 s' },
  mus_victory: { file: 'audio/music/mus_victory', loop: false, moment: 'Resultado del duelo (victoria)', duration: '8–15 s' },
  mus_defeat: { file: 'audio/music/mus_defeat', loop: false, moment: 'Resultado del duelo (derrota, también por inactividad o abandono)', duration: '8–15 s' },
};

export const SFX: Record<SfxId, AudioEntry> = {
  sfx_steps: { file: 'audio/sfx/sfx_steps', moment: 'Inicio de la fase de amago (personajes caminando)', duration: '1–2 s' },
  sfx_confirm: { file: 'audio/sfx/sfx_confirm', moment: 'Al pulsar CONFIRMAR', duration: '0,2–0,4 s' },
  sfx_countdown: { file: 'audio/sfx/sfx_countdown', moment: 'Cada segundo de los 3 últimos de cualquier temporizador', duration: '0,1–0,3 s' },
  sfx_move: { file: 'audio/sfx/sfx_move', moment: 'Revelación de los amagos (desplazamiento lateral)', duration: '0,4–0,8 s' },
  sfx_switch: { file: 'audio/sfx/sfx_switch', moment: 'Resolución: algún personaje CAMBIA', duration: '0,3–0,6 s' },
  sfx_collision: { file: 'audio/sfx/sfx_collision', moment: 'Resolución: ¡COLISIÓN!', duration: '0,8–1,5 s' },
  sfx_dodge: { file: 'audio/sfx/sfx_dodge', moment: 'Resolución: ¡ESQUIVA PERFECTA!', duration: '0,6–1,2 s' },
  sfx_victory: { file: 'audio/sfx/sfx_victory', moment: 'Ganas una ronda / el duelo', duration: '1–2 s' },
  sfx_defeat: { file: 'audio/sfx/sfx_defeat', moment: 'Pierdes una ronda / el duelo', duration: '1–2 s' },
  sfx_reveal: { file: 'audio/sfx/sfx_reveal', moment: 'Revelación de declaraciones y misiones (golpe "DON")', duration: '0,5–1 s' },
  sfx_ui_tap: { file: 'audio/sfx/sfx_ui_tap', moment: 'Seleccionar una opción', duration: '0,05–0,15 s' },
};

export const AUDIO_EXTENSIONS = ['mp3', 'ogg', 'm4a', 'wav'];

export const voiceFile = (character: string, phraseId: string) => `audio/voice/${character}/${phraseId}`;
