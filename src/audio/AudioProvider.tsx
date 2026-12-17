import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { audio } from './AudioManager';
import { useSettings } from '../settings/settings';
import type { CharacterKey } from '../content/characters';

export interface SubtitleLine {
  id: number;
  speaker: 'you' | 'rival';
  character: CharacterKey;
  phraseId: string;
}

interface AudioValue {
  audio: typeof audio;
  /** Un personaje dice una frase: voz japonesa (si existe) + subtítulo en el idioma elegido. */
  say: (speaker: 'you' | 'rival', character: CharacterKey, phraseId: string, ms?: number) => void;
  subtitle: SubtitleLine | null;
  clearSubtitle: () => void;
}

const AudioContext = createContext<AudioValue | null>(null);

export function AudioProvider({ children }: { children: ReactNode }) {
  const { settings } = useSettings();
  const [subtitle, setSubtitle] = useState<SubtitleLine | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const counter = useRef(0);

  useEffect(() => {
    audio.setVolumes(settings);
  }, [settings]);

  const clearSubtitle = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setSubtitle(null);
  }, []);

  const say = useCallback((speaker: 'you' | 'rival', character: CharacterKey, phraseId: string, ms = 3200) => {
    audio.playVoice(character, phraseId);
    counter.current += 1;
    setSubtitle({ id: counter.current, speaker, character, phraseId });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setSubtitle(null), ms);
  }, []);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const value = useMemo(() => ({ audio, say, subtitle, clearSubtitle }), [say, subtitle, clearSubtitle]);
  return <AudioContext.Provider value={value}>{children}</AudioContext.Provider>;
}

export function useAudio(): AudioValue {
  const v = useContext(AudioContext);
  if (!v) throw new Error('useAudio debe usarse dentro de <AudioProvider>');
  return v;
}
