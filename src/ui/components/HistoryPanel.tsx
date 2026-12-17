/**
 * HISTORIAL DEL DUELO
 * Solo muestra información PÚBLICA para el jugador:
 *  - Rondas terminadas: todo (mensajes, amagos, decisión final, choque/esquiva y misiones).
 *  - Ronda en curso: lo propio confirmado y lo del rival SOLO cuando se ha revelado.
 *    Nunca muestra el choque/esquiva ni las misiones de la ronda en curso (se ven en la resolución).
 * En móvil se abre como panel sobre la escena; en escritorio está siempre visible.
 */
import { useI18n } from '../../i18n/i18n';
import { applyFinalAction } from '../../engine/rules';
import type { Declaration, Direction, FinalAction, Goal } from '../../engine/types';
import type { PlayerView } from '../../engine/view';
import { arrowFor, ownSide, rivalSide } from '../scenes/helpers';

interface Side {
  declaration: Declaration | null;
  feint: Direction | null;
  final: FinalAction | null;
  goal: Goal | null;
  achieved: boolean | null;
}

interface Entry {
  index: number;
  current: boolean;
  isTiebreak: boolean;
  collided: boolean | null;
  you: Side;
  rival: Side;
}

function buildEntries(view: PlayerView): Entry[] {
  const me = view.viewer;
  const opp = view.opponent;
  const done: Entry[] = view.history.map((h) => ({
    index: h.index,
    current: false,
    isTiebreak: h.isTiebreak,
    collided: h.resolution.collided,
    you: { declaration: h.declarations[me], feint: h.resolution.feints[me], final: h.resolution.finalActions[me], goal: h.goals[me], achieved: h.resolution.achieved[me] },
    rival: { declaration: h.declarations[opp], feint: h.resolution.feints[opp], final: h.resolution.finalActions[opp], goal: h.goals[opp], achieved: h.resolution.achieved[opp] },
  }));
  const currentDone = view.history.some((h) => h.index === view.roundIndex);
  if (!currentDone) {
    done.push({
      index: view.roundIndex,
      current: true,
      isTiebreak: view.isTiebreak,
      collided: null,
      you: { declaration: view.own.declaration, feint: view.own.feint, final: view.own.finalAction, goal: null, achieved: null },
      rival: { declaration: view.rival.declaration, feint: view.rival.feint, final: view.rival.finalAction, goal: null, achieved: null },
    });
  }
  return done.reverse(); // la más reciente arriba
}

export function HistoryPanel({ view, open, onClose }: { view: PlayerView; open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const entries = buildEntries(view);
  const nothingYet = entries.length === 1 && entries[0].current && !entries[0].you.declaration;

  const decl = (d: Declaration | null) => (d ? `«${t(`declarations.${d}`)}»` : t('history.unknown'));
  const feint = (who: 'you' | 'rival', d: Direction | null) => {
    if (!d) return t('history.unknown');
    const side = who === 'you' ? ownSide(view, d) : rivalSide(view, d);
    return `${arrowFor(side)} ${t(who === 'you' ? 'history.yourDir' : 'history.theirDir', { dir: t(`dir.${d}`) })}`;
  };
  const final = (who: 'you' | 'rival', f: FinalAction | null, d: Direction | null) => {
    if (!f || !d) return t('history.unknown');
    const dir = applyFinalAction(d, f);
    const side = who === 'you' ? ownSide(view, dir) : rivalSide(view, dir);
    return `${t(`action.${f}`)} → ${arrowFor(side)} ${t(who === 'you' ? 'history.yourDir' : 'history.theirDir', { dir: t(`dir.${dir}`) })}`;
  };
  const mission = (s: Side) => (s.goal ? `${t(`goal.${s.goal}`)} ${s.achieved ? '✔ +1' : '✘ +0'}` : '');

  return (
    <aside id="duel-history" className={`history ${open ? 'is-open' : ''}`} aria-label={t('history.title')} data-testid="history">
      <div className="history__head">
        <h2>{t('history.title')}</h2>
        <button type="button" className="strip-btn history__close" onClick={onClose}>
          {t('history.close')}
        </button>
      </div>
      {nothingYet && <p className="hint">{t('history.empty')}</p>}
      {entries.map((e) => (
        <section key={e.index} className={`history-round ${e.current ? 'is-current' : ''}`} data-testid={`hist-r${e.index}`}>
          <header>
            <b>{e.current ? t('history.current', { n: e.index }) : t('history.round', { n: e.index })}</b>
            {e.isTiebreak && <span className="history-round__tb">{t('history.tiebreak')}</span>}
            {e.collided !== null && (
              <span className={e.collided ? 'txt-hit' : 'txt-dodge'}>{t(e.collided ? 'resolution.collision' : 'resolution.dodge')}</span>
            )}
          </header>
          <table>
            <thead>
              <tr>
                <th />
                <th className="col-you">{t('hud.you')}</th>
                <th className="col-rival">{t('hud.rival')}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>{t('history.f1')}</th>
                <td data-testid={`hist-r${e.index}-you-decl`}>{decl(e.you.declaration)}</td>
                <td data-testid={`hist-r${e.index}-rival-decl`}>{decl(e.rival.declaration)}</td>
              </tr>
              <tr>
                <th>{t('history.f2')}</th>
                <td data-testid={`hist-r${e.index}-you-feint`}>{feint('you', e.you.feint)}</td>
                <td data-testid={`hist-r${e.index}-rival-feint`}>{feint('rival', e.rival.feint)}</td>
              </tr>
              {(!e.current || e.you.final || e.rival.final) && (
                <tr>
                  <th>{t('history.f3')}</th>
                  <td>{final('you', e.you.final, e.you.feint)}</td>
                  <td data-testid={`hist-r${e.index}-rival-final`}>{final('rival', e.rival.final, e.rival.feint)}</td>
                </tr>
              )}
              {!e.current && (
                <tr>
                  <th>{t('history.mission')}</th>
                  <td>{mission(e.you)}</td>
                  <td>{mission(e.rival)}</td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      ))}
    </aside>
  );
}
