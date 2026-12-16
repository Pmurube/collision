import { useI18n } from '../../i18n/i18n';
import { collides } from '../../engine/rules';
import type { PlayerView } from '../../engine/view';
import { arrowFor, rivalSide, ownSide } from './helpers';

/** Recordatorio permanente de lo que dijo el rival. */
export function DeclarationReminder({ view }: { view: PlayerView }) {
  const { t } = useI18n();
  if (!view.rival.declaration) return null;
  return (
    <div className="reminder" data-testid="declaration-reminder">
      <span className="tag tag--rival">{t('declaration.rivalSays')}</span> «{t(`declarations.${view.rival.declaration}`)}»
    </div>
  );
}

/** Explica con claridad los dos amagos, incluyendo cómo se ve el del rival en pantalla. */
export function FeintInfo({ view, showOutcome = true }: { view: PlayerView; showOutcome?: boolean }) {
  const { t } = useI18n();
  const own = view.own.feint;
  const rival = view.rival.feint;
  if (!own || !rival) return null;
  const rSide = rivalSide(view, rival);
  const oSide = ownSide(view, own);
  return (
    <div className="feint-info" data-testid="feint-info">
      <p>
        <span className="tag tag--you">{arrowFor(oSide)}</span> {t('feint.yourFeint', { dir: t(`dir.${own}`) })}
      </p>
      <p data-testid="rival-feint-text">
        <span className="tag tag--rival">{arrowFor(rSide)}</span> {t('feint.rivalFeint', { dir: t(`dir.${rival}`) })}{' '}
        <small>({t('feint.rivalOnScreen', { side: t(`dir.${rSide < 0 ? 'LEFT' : 'RIGHT'}`) })})</small>
      </p>
      {showOutcome && (
        <p className="feint-info__outcome">
          {t('feint.ifBothKeep', { outcome: t(collides(own, rival) ? 'outcome.collision' : 'outcome.dodge') })}
        </p>
      )}
    </div>
  );
}
