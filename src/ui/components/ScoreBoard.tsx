import { useI18n } from '../../i18n/i18n';
import type { PlayerView } from '../../engine/view';
import { LogoButton, SoundToggle } from './common';

export function ScoreBoard({ view, onHome }: { view: PlayerView; onHome: () => void }) {
  const { t } = useI18n();
  const bestOf = view.config.bestOf;
  return (
    <header className="hud">
      <LogoButton onClick={onHome} />
      <div className="hud__score" aria-live="polite">
        <span className="hud__player hud__player--you">
          {t('hud.you')} <b data-testid="score-you">{view.scores[view.viewer]}</b>
        </span>
        <span className="hud__sep">–</span>
        <span className="hud__player hud__player--rival">
          <b data-testid="score-rival">{view.scores[view.opponent]}</b> {t('hud.rival')}
        </span>
      </div>
      <div className="hud__meta" data-testid="hud-meta">
        <span>{view.isTiebreak ? t('hud.roundExtra', { n: view.roundIndex }) : t('hud.round', { n: view.roundIndex, total: bestOf })}</span>
        <span>{t('hud.format', { n: bestOf })}</span>
      </div>
      {view.isTiebreak && view.phase !== 'DUEL_RESULT' && <div className="hud__tiebreak">{t('hud.tiebreak')}</div>}
      <SoundToggle />
    </header>
  );
}
