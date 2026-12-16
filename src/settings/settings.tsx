/**
 * Preferencias del jugador guardadas en el navegador (localStorage).
 * Solo: idioma, volumen y preferencias. No hay base de datos.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_LANG, LANGS, type Lang } from '../i18n/i18n';

export type AnimSpeed = 'normal' | 'fast';

export interface Settings {
  lang: Lang;
  master: number; // 0..1
  music: number;
  sfx: number;
  voice: number;
  muted: boolean;
  animSpeed: AnimSpeed;
}

export const DEFAULT_SETTINGS: Settings = {
  lang: DEFAULT_LANG,
  master: 0.8,
  music: 0.6,
  sfx: 0.8,
  voice: 1,
  muted: false,
  animSpeed: 'normal',
};

const KEY = 'collision.settings.v1';
const clamp = (n: unknown, d: number) => (typeof n === 'number' && Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : d);

export function loadSettings(): Settings {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const p = JSON.parse(raw) as Partial<Settings>;
    return {
      lang: LANGS.includes(p.lang as Lang) ? (p.lang as Lang) : DEFAULT_SETTINGS.lang,
      master: clamp(p.master, DEFAULT_SETTINGS.master),
      music: clamp(p.music, DEFAULT_SETTINGS.music),
      sfx: clamp(p.sfx, DEFAULT_SETTINGS.sfx),
      voice: clamp(p.voice, DEFAULT_SETTINGS.voice),
      muted: typeof p.muted === 'boolean' ? p.muted : DEFAULT_SETTINGS.muted,
      animSpeed: p.animSpeed === 'fast' ? 'fast' : 'normal',
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(s: Settings): void {
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(s));
  } catch {
    /* almacenamiento no disponible (modo privado): se ignora */
  }
}

interface SettingsValue {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
}

const SettingsContext = createContext<SettingsValue>({ settings: DEFAULT_SETTINGS, update: () => {} });

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const update = useCallback((patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch })), []);
  useEffect(() => saveSettings(settings), [settings]);
  useEffect(() => {
    document.documentElement.lang = settings.lang;
  }, [settings.lang]);
  const value = useMemo(() => ({ settings, update }), [settings, update]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
