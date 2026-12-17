/**
 * Sistema de traducciones mínimo (sin dependencias).
 * Todos los textos viven en src/i18n/locales/{es,en,ja}.json con identificadores únicos.
 * Uso: const { t } = useI18n();  t('hud.round', { n: 3, total: 5 })
 */
import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import es from './locales/es.json';
import en from './locales/en.json';
import ja from './locales/ja.json';

export type Lang = 'es' | 'en' | 'ja';
export const LANGS: readonly Lang[] = ['es', 'en', 'ja'] as const;
export const DEFAULT_LANG: Lang = 'es';

type Dict = Record<string, string>;

export function flatten(obj: Record<string, unknown>, prefix = ''): Dict {
  const out: Dict = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object') Object.assign(out, flatten(v as Record<string, unknown>, key));
    else out[key] = String(v);
  }
  return out;
}

export const DICTIONARIES: Record<Lang, Dict> = { es: flatten(es), en: flatten(en), ja: flatten(ja) };

export type Params = Record<string, string | number>;

export function translate(lang: Lang, key: string, params?: Params): string {
  const raw = DICTIONARIES[lang][key] ?? DICTIONARIES[DEFAULT_LANG][key];
  if (raw === undefined) {
    if (import.meta.env?.DEV) console.warn(`[i18n] Falta la clave: ${key}`);
    return key;
  }
  if (!params) return raw;
  return raw.replace(/\{(\w+)\}/g, (_, p: string) => (params[p] !== undefined ? String(params[p]) : `{${p}}`));
}

interface I18nValue {
  lang: Lang;
  t: (key: string, params?: Params) => string;
}

const I18nContext = createContext<I18nValue>({ lang: DEFAULT_LANG, t: (k, p) => translate(DEFAULT_LANG, k, p) });

export function I18nProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const t = useCallback((key: string, params?: Params) => translate(lang, key, params), [lang]);
  const value = useMemo(() => ({ lang, t }), [lang, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
