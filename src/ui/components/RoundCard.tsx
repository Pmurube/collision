/**
 * "ESTA RONDA": lo que ha dicho y hecho cada uno en la ronda EN CURSO (no muestra rondas anteriores).
 * Solo usa información pública de la PlayerView: lo del rival aparece cuando ya se ha revelado.
 * Escritorio: siempre visible en la columna derecha. Móvil: se abre con el botón ☰.
 */
import { useI18n } from '../../i18n/i18n';
import { applyFinalAction, collides } from '../../engine/rules';
import type { Declaration, Direction, FinalAction } from '../../engine/types';
import type { PlayerView } from '../../engine/view';
import { arrowFor, ownSide, rivalSide } from '../scenes/helpers';

export function RoundCard({ view, open, onClose }: { view: PlayerView; open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  if (view.phase === 'DUEL_RESULT') return null;

  const decl = (d: Declaration | null) => (d ? `«${t(`declarations.${d}`)}»` : t('roundCard.unknown'));
  const dirText = (who: 'you' | 'rival', d: Direction) => {
    const side = who === 'you' ? ownSide(view, d) : rivalSide(view, d);
    return `${arrowFor(side)} ${t(who === 'you' ? 'roundCard.yourDir' : 'roundCard.theirDir', { dir: t(`dir.${d}`) })}`;
  };
  const feint = (who: 'you' | 'rival', d: Direction | null) => (d ? dirText(who, d) : t('roundCard.unknown'));
  const final = (who: 'you' | 'rival', f: FinalAction | null, d: Direction | null) =>
    f && d ? `${t(`action.${f}`)} · ${dirText(who, applyFinalAction(d, f))}` : t('roundCard.unknown');

  const { own, rival } = view;
  const showKeepHint = view.phase === 'FINAL_DECISION' && own.feint && rival.feint;

  return (
    <aside id="round-card" className={`round-card ${open ? 'is-open' : ''}`} aria-label={t('roundCard.title')} data-testid="round-card">
      <div className="panel-head">
        <h2>{t('roundCard.title')}</h2>
        <button type="button" className="round-card__close" onClick={onClose}>
          {t('roundCard.close')}
        </button>
      </div>
      <table className="round-table">
        <thead>
          <tr>
            <th />
            <th className="col-you">{t('hud.you')}</th>
            <th className="col-rival">{t('hud.rival')}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>{t('roundCard.f1')}</th>
            <td data-testid="rc-you-decl">{decl(own.declaration)}</td>
            <td data-testid="rc-rival-decl">{decl(rival.declaration)}</td>
          </tr>
          <tr>
            <th>{t('roundCard.f2')}</th>
            <td data-testid="rc-you-feint">{feint('you', own.feint)}</td>
            <td data-testid="rc-rival-feint">{feint('rival', rival.feint)}</td>
          </tr>
          <tr>
            <th>{t('roundCard.f3')}</th>
            <td data-testid="rc-you-final">{final('you', own.finalAction, own.feint)}</td>
            <td data-testid="rc-rival-final">{final('rival', rival.finalAction, rival.feint)}</td>
          </tr>
        </tbody>
      </table>
      {showKeepHint && (
        <p className="round-card__hint" data-testid="rc-keep-hint">
          {t('roundCard.ifBothKeep', { outcome: t(collides(own.feint!, rival.feint!) ? 'outcome.collision' : 'outcome.dodge') })}
        </p>
      )}
      {own.feint && <p className="round-card__note">{t('roundCard.arrowsNote')}</p>}
    </aside>
  );
}
