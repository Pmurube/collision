import { useI18n } from '../../i18n/i18n';
import type { PlayerView } from '../../engine/view';
import { LogoButton, SoundToggle } from './common';

/** Barra superior del duelo: logo (portada), marcador, sonido y salir. */
export function GameTopBar({ view, onHome, onExit }: { view: PlayerView; onHome: () => void; onExit: () => void }) {
  const { t } = useI18n();
  const finished = view.phase === 'DUEL_RESULT';
  return (
    <header className="topbar">
      <LogoButton onClick={onHome} />
      <div className="score" aria-live="polite" aria-label={t('hud.score')}>
        <span className="score__side score__side--you">
          <small>{t('hud.you')}</small>
          <b data-testid="score-you">{view.scores[view.viewer]}</b>
        </span>
        <span className="score__sep">–</span>
        <span className="score__side score__side--rival">
          <b data-testid="score-rival">{view.scores[view.opponent]}</b>
          <small>{t('hud.rival')}</small>
        </span>
      </div>
      <span className="topbar__actions">
        <SoundToggle />
        {!finished && (
          <button type="button" className="exit-btn" onClick={onExit} aria-label={t('hud.exit')} title={t('hud.exit')} data-testid="exit">
            <span aria-hidden="true">✕</span>
            <span className="exit-btn__text">{t('hud.exit')}</span>
          </button>
        )}
      </span>
    </header>
  );
}
