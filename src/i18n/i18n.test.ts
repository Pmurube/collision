import { describe, expect, it } from 'vitest';
import { DICTIONARIES, LANGS, translate } from './i18n';
import { PHRASES } from '../content/phrases';
import { DECLARATIONS } from '../engine/types';

describe('Traducciones', () => {
  const esKeys = Object.keys(DICTIONARIES.es).sort();
  for (const lang of LANGS) {
    it(`${lang}: tiene exactamente las mismas claves que es.json`, () => {
      expect(Object.keys(DICTIONARIES[lang]).sort()).toEqual(esKeys);
    });
    it(`${lang}: ningún texto vacío`, () => {
      for (const [k, v] of Object.entries(DICTIONARIES[lang])) expect(v.trim(), k).not.toBe('');
    });
    it(`${lang}: todas las frases del catálogo tienen subtítulo`, () => {
      for (const p of PHRASES) expect(DICTIONARIES[lang][`phrases.${p.id}`], p.id).toBeTruthy();
    });
    it(`${lang}: todas las declaraciones tienen texto`, () => {
      for (const d of DECLARATIONS) expect(DICTIONARIES[lang][`declarations.${d}`]).toBeTruthy();
    });
  }
  it('interpola parámetros', () => {
    expect(translate('es', 'hud.round', { n: 2, total: 5 })).toBe('Ronda 2 de 5');
    expect(translate('en', 'hud.round', { n: 2, total: 5 })).toBe('Round 2 of 5');
    expect(translate('ja', 'hud.format', { n: 3 })).toBe('3本勝負');
    expect(translate('es', 'setup.bestOf', { n: 3 })).toBe('Mejor de 3');
  });
  it('texto del formato de duelo (v0.3)', () => {
    expect(translate('es', 'setup.bestOfDesc', { n: 3 })).toBe('3 rondas. Si hay empate, se juega una más.');
    expect(translate('es', 'setup.bestOfDesc', { n: 5 })).toBe('5 rondas. Si hay empate, se juega una más.');
  });
  it('las frases obligatorias existen', () => {
    expect(translate('es', 'phrases.obj_collide_1')).toBe('No importa lo que ocurra. Nuestros caminos deben cruzarse.');
    expect(translate('es', 'phrases.obj_avoid_1')).toBe('Nuestros destinos jamás deben encontrarse.');
  });
});
