import { useI18n } from '../../i18n/i18n';
import type { PlayerView } from '../../engine/view';

/**
 * Franja siempre visible: misión secreta propia + accesos a Historial y Salir.
 * En móviles estrechos los botones muestran solo el icono (la misión nunca se recorta).
 */
export function MissionStrip({
  view,
  historyOpen,
  onToggleHistory,
  onExit,
}: {
  view: PlayerView;
  historyOpen: boolean;
  onToggleHistory: () => void;
  onExit: () => void;
}) {
  const { t } = useI18n();
  const finished = view.phase === 'DUEL_RESULT';
  return (
    <div className="mission-strip">
      {!finished ? (
        <span className={`mission-chip mission-chip--${view.ownGoal}`} data-testid="mission-chip">
          {t('hud.mission')}: <b>{t(`goal.${view.ownGoal}`)}</b>
        </span>
      ) : (
        <span />
      )}
      <span className="mission-strip__actions">
        <button
          type="button"
          className={`strip-btn history-toggle ${historyOpen ? 'is-on' : ''}`}
          onClick={onToggleHistory}
          aria-expanded={historyOpen}
          aria-controls="duel-history"
          aria-label={t('hud.history')}
          title={t('hud.history')}
          data-testid="history-toggle"
        >
          <span className="strip-btn__icon" aria-hidden="true">☰</span>
          <span className="strip-btn__text">{t('hud.history')}</span>
        </button>
        {!finished && (
          <button
            type="button"
            className="strip-btn strip-btn--exit"
            onClick={onExit}
            aria-label={t('hud.exit')}
            title={t('hud.exit')}
            data-testid="exit"
          >
            <span className="strip-btn__icon" aria-hidden="true">✕</span>
            <span className="strip-btn__text">{t('hud.exit')}</span>
          </button>
        )}
      </span>
    </div>
  );
}
