import { useI18n } from '../../i18n/i18n';
import type { PlayerView } from '../../engine/view';
import type { PhaseTiming } from '../../game/MatchController';
import { TimerBar } from './TimerBar';

/** Estado del duelo: ronda, fase, tiempo y misión secreta (siempre visible). */
export function StatusPanel({
  view,
  timing,
  now,
  roundOpen,
  onToggleRound,
}: {
  view: PlayerView;
  timing: PhaseTiming | null;
  now: () => number;
  roundOpen: boolean;
  onToggleRound: () => void;
}) {
  const { t } = useI18n();
  const finished = view.phase === 'DUEL_RESULT';
  const bestOf = view.config.bestOf;
  return (
    <section className="status" aria-label={t('hud.phase')}>
      <div className="status__round" data-testid="hud-meta">
        <span>{view.isTiebreak ? t('hud.roundExtra', { n: view.roundIndex }) : t('hud.round', { n: view.roundIndex, total: bestOf })}</span>
        <span className="status__format">{t('hud.format', { n: bestOf })}</span>
      </div>
      <div className="status__phase" data-testid="phase-name">
        {t(`phase.${view.phase}`)}
      </div>
      <div className="status__timer">
        <TimerBar key={timing ? `${timing.phase}-${timing.deadline}` : 'none'} timing={timing} now={now} />
      </div>
      {!finished && (
        <div className={`mission-chip mission-chip--${view.ownGoal}`} data-testid="mission-chip">
          {t('hud.mission')}: <b>{t(`goal.${view.ownGoal}`)}</b>
        </div>
      )}
      {!finished && (
        <button
          type="button"
          className={`round-toggle ${roundOpen ? 'is-on' : ''}`}
          onClick={onToggleRound}
          aria-expanded={roundOpen}
          aria-controls="round-card"
          aria-label={t('hud.roundToggle')}
          title={t('hud.roundToggle')}
          data-testid="round-toggle"
        >
          ☰
        </button>
      )}
      {view.isTiebreak && !finished && <div className="status__tiebreak">{t('hud.tiebreak')}</div>}
    </section>
  );
}
