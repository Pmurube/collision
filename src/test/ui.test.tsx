// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '../App';

let errors: unknown[] = [];
beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  errors = [];
  vi.spyOn(console, 'error').mockImplementation((...a) => {
    errors.push(a);
  });
  vi.spyOn(console, 'warn').mockImplementation((...a) => {
    errors.push(a);
  });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const tick = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
const click = (id: string) => act(() => void fireEvent.click(screen.getByTestId(id)));
const phase = () => document.querySelector('[data-phase]')?.getAttribute('data-phase');

function goToGame(target: '3' | '5' | '7' = '3', diff = 'NORMAL') {
  click('menu-play');
  click('mode-bot');
  click(`diff-${diff}`);
  click(`target-${target}`);
  click('start');
}

/** Juega automáticamente hasta el resultado del duelo. Devuelve las fases vistas. */
function playUntilDuelEnds(maxSteps = 4000) {
  const seen = new Set<string>();
  for (let i = 0; i < maxSteps && phase() !== 'DUEL_RESULT'; i++) {
    const p = phase()!;
    seen.add(p);
    const has = (id: string) => screen.queryByTestId(id) !== null;
    if (p === 'OBJECTIVE') click('objective-continue');
    else if (p === 'DECLARATION' && has('confirm')) {
      click('decl-NO_REVEAL');
      click('confirm');
    } else if (p === 'FEINT' && has('confirm')) {
      click(i % 2 ? 'feint-LEFT' : 'feint-RIGHT');
      click('confirm');
    } else if (p === 'FINAL_DECISION' && has('confirm')) {
      click(i % 3 ? 'final-KEEP' : 'final-SWITCH');
      click('confirm');
    } else if (p === 'ROUND_RESULT') click('round-continue');
    else tick(300);
  }
  return seen;
}

describe('Interfaz', () => {
  it('portada en español por defecto y cambio de idioma (ES/EN/JA)', () => {
    render(<App />);
    expect(screen.getByTestId('menu-play').textContent).toBe('Jugar');
    act(() => void fireEvent.click(screen.getByText('English')));
    expect(screen.getByTestId('menu-play').textContent).toBe('Play');
    act(() => void fireEvent.click(screen.getByText('日本語')));
    expect(screen.getByTestId('menu-play').textContent).toBe('プレイ');
    expect(JSON.parse(localStorage.getItem('collision.settings.v1')!).lang).toBe('ja');
  });

  it('el modo online aparece desactivado como "Próximamente"', () => {
    render(<App />);
    click('menu-play');
    const online = screen.getByTestId('mode-online') as HTMLButtonElement;
    expect(online.disabled).toBe(true);
    expect(online.textContent).toContain('Próximamente');
  });

  it('botón de silencio activa/desactiva el sonido', () => {
    render(<App />);
    const btn = screen.getByLabelText('Silenciar');
    act(() => void fireEvent.click(btn));
    expect(screen.getByLabelText('Activar sonido')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('collision.settings.v1')!).muted).toBe(true);
  });

  it('CONFIRMAR está desactivado hasta elegir; tras confirmar se bloquea la elección', () => {
    render(<App />);
    goToGame();
    expect(phase()).toBe('OBJECTIVE');
    expect(screen.getByTestId('mission-goal').textContent).toMatch(/CHOCAR|NO CHOCAR/);
    click('objective-continue');
    expect(phase()).toBe('DECLARATION');
    expect((screen.getByTestId('confirm') as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByTestId('rival-declaration').textContent).toBe('?');
    click('decl-PASS_LEFT');
    click('decl-PASS_RIGHT'); // se puede cambiar antes de confirmar
    expect(screen.getByTestId('decl-PASS_RIGHT').getAttribute('aria-pressed')).toBe('true');
    click('confirm');
    expect((screen.getByTestId('decl-PASS_LEFT') as HTMLButtonElement).disabled).toBe(true);
    tick(3000); // la máquina confirma dentro del límite → revelación
    expect(screen.getByTestId('rival-declaration').textContent).not.toBe('?');
  });

  it('el amago del rival se explica con su dirección y el lado de pantalla', () => {
    render(<App />);
    goToGame();
    click('objective-continue');
    click('decl-NO_REVEAL');
    click('confirm');
    for (let i = 0; i < 40 && phase() !== 'FEINT'; i++) tick(300);
    expect(phase()).toBe('FEINT');
    expect(screen.getByTestId('declaration-reminder')).toBeTruthy();
    click('feint-LEFT');
    click('confirm');
    for (let i = 0; i < 20 && !screen.queryByTestId('feint-info'); i++) tick(200);
    const txt = screen.getByTestId('rival-feint-text').textContent!;
    expect(txt).toMatch(/SU (izquierda|derecha)/);
    expect(txt).toMatch(/en tu pantalla: hacia la (izquierda|derecha)/);
    // Coherencia geométrica: si el rival va a SU derecha, en tu pantalla va a la izquierda.
    if (/SU derecha/.test(txt)) expect(txt).toMatch(/pantalla: hacia la izquierda/);
    else expect(txt).toMatch(/pantalla: hacia la derecha/);
  });

  it('tiempo agotado → derrota por inactividad con explicación; se puede volver a jugar', () => {
    render(<App />);
    goToGame();
    click('objective-continue');
    tick(10_100);
    expect(phase()).toBe('DUEL_RESULT');
    expect(screen.getByTestId('duel-result').textContent).toBe('Derrota por inactividad');
    expect(screen.getByTestId('duel-explain').textContent).toContain('Fase 1 · La declaración');
    click('play-again');
    tick(50);
    expect(phase()).toBe('OBJECTIVE');
    expect(screen.getByTestId('score-you').textContent).toBe('0');
  });

  for (const target of ['3', '5', '7'] as const) {
    it(`duelo completo a ${target} puntos desde la interfaz, sin errores ni avisos de consola`, () => {
      render(<App />);
      goToGame(target, target === '7' ? 'HARD' : target === '5' ? 'EASY' : 'NORMAL');
      const seen = playUntilDuelEnds();
      expect(phase()).toBe('DUEL_RESULT');
      for (const p of ['OBJECTIVE', 'DECLARATION', 'FEINT', 'FINAL_DECISION', 'RESOLUTION', 'ROUND_RESULT']) {
        expect(seen.has(p), p).toBe(true);
      }
      const you = Number(screen.getByTestId('score-you').textContent);
      const rival = Number(screen.getByTestId('score-rival').textContent);
      expect(Math.max(you, rival)).toBeGreaterThanOrEqual(Number(target));
      expect(you).not.toBe(rival);
      expect(screen.getByTestId('duel-result').textContent).toBe(you > rival ? '¡VICTORIA!' : 'DERROTA');
      click('to-menu');
      expect(screen.getByTestId('menu-play')).toBeTruthy();
      expect(errors).toEqual([]);
    });
  }

  it('la resolución muestra primero choque/esquiva y después las misiones', () => {
    render(<App />);
    goToGame();
    for (let i = 0; i < 400 && phase() !== 'RESOLUTION'; i++) {
      const p = phase();
      const has = (id: string) => screen.queryByTestId(id) !== null;
      if (p === 'OBJECTIVE') click('objective-continue');
      else if (p === 'DECLARATION' && has('confirm')) { click('decl-WANT_AVOID'); click('confirm'); }
      else if (p === 'FEINT' && has('confirm')) { click('feint-RIGHT'); click('confirm'); }
      else if (p === 'FINAL_DECISION' && has('confirm')) { click('final-KEEP'); click('confirm'); }
      else tick(100);
    }
    expect(phase()).toBe('RESOLUTION');
    expect(screen.queryByTestId('physical-result')).toBeNull();
    expect(screen.queryByTestId('goals-revealed')).toBeNull();
    for (let i = 0; i < 40 && !screen.queryByTestId('physical-result'); i++) tick(100);
    expect(screen.queryByTestId('physical-result')).not.toBeNull();
    expect(screen.queryByTestId('goals-revealed')).toBeNull();
    for (let i = 0; i < 40 && !screen.queryByTestId('goals-revealed'); i++) tick(100);
    expect(screen.queryByTestId('goals-revealed')).not.toBeNull();
  });
});
