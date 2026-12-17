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
const has = (id: string) => screen.queryByTestId(id) !== null;
const text = (id: string) => screen.getByTestId(id).textContent ?? '';

function goToGame(bestOf: '3' | '5' = '3', diff = 'NORMAL') {
  click('menu-play');
  click('mode-bot');
  click(`diff-${diff}`);
  click(`bestof-${bestOf}`);
  click('start');
}

/** Juega automáticamente hasta el resultado del duelo. Comprueba la misión visible en cada paso. */
function playUntilDuelEnds(maxSteps = 5000) {
  const seen = new Set<string>();
  for (let i = 0; i < maxSteps && phase() !== 'DUEL_RESULT'; i++) {
    const p = phase()!;
    seen.add(p);
    expect(text('mission-chip')).toMatch(/TU MISIÓN: (CHOCAR|NO CHOCAR)/);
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

/** Avanza hasta la fase indicada (confirmando con valores fijos). */
function playTo(target: string, max = 600) {
  for (let i = 0; i < max && phase() !== target; i++) {
    const p = phase();
    if (p === 'OBJECTIVE') click('objective-continue');
    else if (p === 'DECLARATION' && has('confirm')) {
      click('decl-PASS_LEFT');
      click('confirm');
    } else if (p === 'FEINT' && has('confirm')) {
      click('feint-RIGHT');
      click('confirm');
    } else if (p === 'FINAL_DECISION' && has('confirm')) {
      click('final-KEEP');
      click('confirm');
    } else if (p === 'ROUND_RESULT') click('round-continue');
    else tick(100);
  }
}

describe('Interfaz', () => {
  it('portada en español por defecto y cambio de idioma (ES/EN/JA)', () => {
    render(<App />);
    expect(text('menu-play')).toBe('Jugar');
    act(() => void fireEvent.click(screen.getByText('English')));
    expect(text('menu-play')).toBe('Play');
    act(() => void fireEvent.click(screen.getByText('日本語')));
    expect(text('menu-play')).toBe('プレイ');
    expect(JSON.parse(localStorage.getItem('collision.settings.v1')!).lang).toBe('ja');
  });

  it('el modo online aparece desactivado como "Próximamente"', () => {
    render(<App />);
    click('menu-play');
    const online = screen.getByTestId('mode-online') as HTMLButtonElement;
    expect(online.disabled).toBe(true);
    expect(online.textContent).toContain('Próximamente');
  });

  it('configuración: Mejor de 3 / Mejor de 5 con el texto nuevo', () => {
    render(<App />);
    click('menu-play');
    click('mode-bot');
    expect(text('bestof-3')).toBe('Mejor de 33 rondas. Si hay empate, se juega una más.');
    expect(text('bestof-5')).toBe('Mejor de 55 rondas. Si hay empate, se juega una más.');
    expect(screen.queryByTestId('bestof-7')).toBeNull();
  });

  it('el logo de los menús lleva a la portada', () => {
    render(<App />);
    click('menu-play');
    click('mode-bot');
    click('logo-home');
    expect(has('menu-play')).toBe(true);
  });

  it('botón de silencio activa/desactiva el sonido', () => {
    render(<App />);
    act(() => void fireEvent.click(screen.getByLabelText('Silenciar')));
    expect(screen.getByLabelText('Activar sonido')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('collision.settings.v1')!).muted).toBe(true);
  });

  it('estructura del duelo: marcador, ronda, fase y misión en los bloques de estado; acciones aparte', () => {
    render(<App />);
    goToGame('3');
    const game = document.querySelector('.game')!;
    const top = game.querySelector('.topbar')!;
    const status = game.querySelector('.status')!;
    expect(top.contains(screen.getByTestId('score-you'))).toBe(true);
    expect(status.contains(screen.getByTestId('hud-meta'))).toBe(true);
    expect(status.contains(screen.getByTestId('phase-name'))).toBe(true);
    expect(status.contains(screen.getByTestId('mission-chip'))).toBe(true);
    expect(text('hud-meta')).toContain('Ronda 1 de 3');
    expect(text('phase-name')).toBe('Fase 0 · El destino');
  });

  it('las frases de los personajes van en la zona de animación, nunca en el panel de acción', () => {
    render(<App />);
    goToGame();
    const sub = screen.getByTestId('subtitle');
    expect(document.querySelector('.stage-area')!.contains(sub)).toBe(true);
    expect(screen.getByTestId('action-panel').contains(sub)).toBe(false);
    expect(sub.textContent).toMatch(/Rival/); // la presentación del rival en la ronda 1
    // Durante la revelación, el panel de acción solo tiene "Saltar"
    click('objective-continue');
    click('decl-PASS_LEFT');
    click('confirm');
    for (let i = 0; i < 40 && text('rival-declaration') === '?'; i++) tick(100);
    const panel = screen.getByTestId('action-panel');
    expect(panel.querySelectorAll('button').length).toBe(1);
    expect(panel.textContent).not.toMatch(/Pasaré|Quiero|No quiero|No pienso/);
  });

  it('la misión es visible en todas las fases y coincide con la de la Fase 0', () => {
    render(<App />);
    goToGame();
    const goal = text('mission-goal');
    expect(text('mission-chip')).toBe(`TU MISIÓN: ${goal}`);
    const seen = new Set<string>();
    for (let i = 0; i < 400 && phase() !== 'ROUND_RESULT'; i++) {
      seen.add(phase()!);
      expect(text('mission-chip')).toBe(`TU MISIÓN: ${goal}`);
      const p = phase();
      if (p === 'OBJECTIVE') click('objective-continue');
      else if (p === 'DECLARATION' && has('confirm')) { click('decl-NO_REVEAL'); click('confirm'); }
      else if (p === 'FEINT' && has('confirm')) { click('feint-LEFT'); click('confirm'); }
      else if (p === 'FINAL_DECISION' && has('confirm')) { click('final-KEEP'); click('confirm'); }
      else tick(100);
    }
    expect(text('mission-chip')).toBe(`TU MISIÓN: ${goal}`);
    expect([...seen]).toEqual(['OBJECTIVE', 'DECLARATION', 'FEINT', 'FINAL_DECISION', 'RESOLUTION']);
  });

  it('CONFIRMAR está desactivado hasta elegir; tras confirmar se bloquea la elección', () => {
    render(<App />);
    goToGame();
    click('objective-continue');
    expect((screen.getByTestId('confirm') as HTMLButtonElement).disabled).toBe(true);
    expect(text('rival-declaration')).toBe('?');
    click('decl-PASS_LEFT');
    click('decl-PASS_RIGHT');
    expect(screen.getByTestId('decl-PASS_RIGHT').getAttribute('aria-pressed')).toBe('true');
    click('confirm');
    expect((screen.getByTestId('decl-PASS_LEFT') as HTMLButtonElement).disabled).toBe(true);
    tick(3000);
    expect(text('rival-declaration')).not.toBe('?');
  });

  it('"Esta ronda": lo del rival solo aparece tras revelarse y nunca muestra rondas anteriores', () => {
    render(<App />);
    goToGame();
    click('round-toggle');
    expect(screen.getByTestId('round-card').className).toContain('is-open');
    click('objective-continue');
    click('decl-WANT_AVOID');
    click('confirm');
    expect(text('rc-you-decl')).toContain('No quiero chocarme contigo');
    expect(text('rc-rival-decl')).toBe('—');
    for (let i = 0; i < 40 && text('rival-declaration') === '?'; i++) tick(100);
    expect(text('rc-rival-decl')).toBe('«' + text('rival-declaration') + '»');
    playTo('FEINT');
    click('feint-LEFT');
    click('confirm');
    expect(text('rc-you-feint')).toBe('⬅ tu izquierda');
    expect(text('rc-rival-feint')).toBe('—');
    for (let i = 0; i < 40 && text('rc-rival-feint') === '—'; i++) tick(100);
    // Coherencia geométrica: SU derecha se ve hacia la izquierda de tu pantalla.
    expect(text('rc-rival-feint')).toMatch(/^(⬅ SU derecha|➡ SU izquierda)$/);
    playTo('FINAL_DECISION');
    expect(text('rc-keep-hint')).toMatch(/Si los dos mantenéis: (CHOQUE|ESQUIVA)/);
    expect(text('rc-rival-final')).toBe('—');
    playTo('ROUND_RESULT');
    click('round-continue');
    expect(phase()).toBe('OBJECTIVE');
    // Ronda nueva: la tarjeta vuelve a estar vacía (no se arrastra la ronda anterior).
    expect(text('rc-you-decl')).toBe('—');
    expect(text('rc-you-feint')).toBe('—');
    expect(text('rc-rival-final')).toBe('—');
  });

  it('último segundo: cada botón indica qué pasa si el rival mantiene', () => {
    render(<App />);
    goToGame();
    playTo('FINAL_DECISION');
    const keep = text('final-KEEP');
    const sw = text('final-SWITCH');
    expect(keep).toMatch(/Si el rival mantiene: (CHOQUE|ESQUIVA)/);
    expect(sw).toMatch(/Si el rival mantiene: (CHOQUE|ESQUIVA)/);
    expect(keep.includes('CHOQUE')).not.toBe(sw.includes('CHOQUE'));
  });

  it('salir: pide confirmación; "Seguir jugando" no cambia nada; "Abandonar" = derrota por abandono', () => {
    render(<App />);
    goToGame();
    click('objective-continue');
    click('exit');
    expect(has('confirm-dialog')).toBe(true);
    click('dialog-cancel');
    expect(has('confirm-dialog')).toBe(false);
    expect(phase()).toBe('DECLARATION');
    click('exit');
    click('dialog-confirm');
    expect(phase()).toBe('DUEL_RESULT');
    expect(text('duel-result')).toBe('Derrota por abandono');
    expect(has('exit')).toBe(false);
    click('play-again');
    tick(50);
    expect(phase()).toBe('OBJECTIVE');
  });

  it('logo durante el duelo: confirma, cuenta como derrota y vuelve a la portada', () => {
    render(<App />);
    goToGame();
    click('objective-continue');
    click('logo-home');
    expect(has('confirm-dialog')).toBe(true);
    click('dialog-confirm');
    expect(has('menu-play')).toBe(true);
  });

  it('logo tras terminar el duelo: vuelve directo a la portada sin preguntar', () => {
    render(<App />);
    goToGame();
    click('objective-continue');
    tick(10_100);
    expect(phase()).toBe('DUEL_RESULT');
    click('logo-home');
    expect(has('confirm-dialog')).toBe(false);
    expect(has('menu-play')).toBe(true);
  });

  it('tiempo agotado → derrota por inactividad con explicación; se puede volver a jugar', () => {
    render(<App />);
    goToGame();
    click('objective-continue');
    tick(10_100);
    expect(phase()).toBe('DUEL_RESULT');
    expect(text('duel-result')).toBe('Derrota por inactividad');
    expect(text('duel-explain')).toContain('Fase 1 · La declaración');
    click('play-again');
    tick(50);
    expect(phase()).toBe('OBJECTIVE');
    expect(text('score-you')).toBe('0');
  });

  it('hay un segundo extra antes de pasar del amago al último segundo (y "Saltar" lo acorta)', () => {
    const waitAfterReveal = (skip: boolean) => {
      render(<App />);
      goToGame();
      playTo('FEINT');
      click('feint-LEFT');
      click('confirm');
      for (let i = 0; i < 40 && !has('skip'); i++) tick(50);
      if (skip) click('skip');
      let elapsed = 0;
      while (phase() === 'FEINT' && elapsed < 10_000) {
        tick(50);
        elapsed += 50;
      }
      cleanup();
      return elapsed;
    };
    const normal = waitAfterReveal(false);
    expect(normal).toBeGreaterThanOrEqual(3800); // 1000 + 2000 + 1000 de pausa extra
    expect(normal).toBeLessThanOrEqual(4500);
    expect(waitAfterReveal(true)).toBeLessThan(800);
  });

  for (const bestOf of ['3', '5'] as const) {
    it(`duelo completo al mejor de ${bestOf} desde la interfaz, sin errores ni avisos de consola`, () => {
      render(<App />);
      goToGame(bestOf, bestOf === '5' ? 'HARD' : 'EASY');
      const seen = playUntilDuelEnds();
      expect(phase()).toBe('DUEL_RESULT');
      for (const p of ['OBJECTIVE', 'DECLARATION', 'FEINT', 'FINAL_DECISION', 'RESOLUTION', 'ROUND_RESULT']) {
        expect(seen.has(p), p).toBe(true);
      }
      const you = Number(text('score-you'));
      const rival = Number(text('score-rival'));
      expect(you).not.toBe(rival);
      expect(text('duel-result')).toBe(you > rival ? '¡VICTORIA!' : 'DERROTA');
      click('to-menu');
      expect(has('menu-play')).toBe(true);
      expect(errors).toEqual([]);
    });
  }

  it('la resolución muestra primero choque/esquiva y después las misiones (en la zona de animación)', () => {
    render(<App />);
    goToGame();
    playTo('RESOLUTION');
    expect(has('physical-result')).toBe(false);
    expect(has('goals-revealed')).toBe(false);
    expect(document.querySelector('.stage-area')!.contains(screen.getByTestId('resolution-log'))).toBe(true);
    for (let i = 0; i < 40 && !has('physical-result'); i++) tick(100);
    expect(has('physical-result')).toBe(true);
    expect(has('goals-revealed')).toBe(false);
    for (let i = 0; i < 40 && !has('goals-revealed'); i++) tick(100);
    expect(has('goals-revealed')).toBe(true);
  });
});
