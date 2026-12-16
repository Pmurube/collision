import { useI18n } from '../../i18n/i18n';
import type { PlayerView } from '../../engine/view';
import { SoundToggle } from './common';

export function ScoreBoard({ view }: { view: PlayerView }) {
  const { t } = useI18n();
  return (
    <header className="hud">
      <div className="hud__score" aria-live="polite">
        <span className="hud__player hud__player--you">
          {t('hud.you')} <b data-testid="score-you">{view.scores[view.viewer]}</b>
        </span>
        <span className="hud__sep">–</span>
        <span className="hud__player hud__player--rival">
          <b data-testid="score-rival">{view.scores[view.opponent]}</b> {t('hud.rival')}
        </span>
      </div>
      <div className="hud__meta">
        <span>{t('hud.round', { n: view.roundIndex })}</span>
        <span>·</span>
        <span>{t('hud.target', { n: view.config.targetScore })}</span>
      </div>
      {view.isTiebreak && view.phase !== 'DUEL_RESULT' && <div className="hud__tiebreak">{t('hud.tiebreak')}</div>}
      <SoundToggle />
    </header>
  );
}
