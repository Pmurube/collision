import { useI18n } from '../../i18n/i18n';
import { isTiebreakRound } from '../../engine/rules';
import type { MatchController } from '../../game/MatchController';
import type { PlayerView } from '../../engine/view';
import { Button } from '../components/common';
import { assetUrl } from '../../assets/registry';
import { PhaseLayout } from './PhaseLayout';
import { roundWinnerKey } from './ResolutionPhase';

/** RESULTADO DE RONDA: choque/esquiva, misiones, ganadores, puntos y marcador actualizado. */
export function RoundResultPhase({ view, ctl }: { view: PlayerView; ctl: MatchController }) {
  const { t } = useI18n();
  const res = view.resolution!;
  const me = view.viewer;
  const opp = view.opponent;
  const finished = view.winner !== null;
  const tiebreakNext = !finished && isTiebreakRound(view.roundIndex + 1, view.config.bestOf);

  return (
    <PhaseLayout
      scene={
        <div className="stage stage--card" style={{ backgroundImage: `url(${assetUrl(res.collided ? 'bg.impact' : 'bg.speed')})` }}>
          <div className="card anim-slam" data-testid="round-result">
            <h2>{t('roundResult.title', { n: view.roundIndex })}</h2>
            <p className={`card__physical ${res.collided ? 'txt-hit' : 'txt-dodge'}`}>{t(res.collided ? 'resolution.collision' : 'resolution.dodge')}</p>
            <p className="card__why">{t(res.collided ? 'roundResult.whyCollide' : 'roundResult.whyDodge')}</p>
            <table className="card__table">
              <tbody>
                <tr>
                  <th />
                  <th>{t('hud.you')}</th>
                  <th>{t('hud.rival')}</th>
                </tr>
                <tr>
                  <td>{t('resolution.goalsRevealed')}</td>
                  <td>{t(`goal.${view.ownGoal}`)}</td>
                  <td>{t(`goal.${view.opponentGoal}`)}</td>
                </tr>
                <tr>
                  <td>{t('roundResult.points')}</td>
                  <td className={res.points[me] ? 'txt-win' : ''}>+{res.points[me]}</td>
                  <td className={res.points[opp] ? 'txt-win' : ''}>+{res.points[opp]}</td>
                </tr>
                <tr className="card__score">
                  <td>{t('roundResult.score')}</td>
                  <td>{view.scores[me]}</td>
                  <td>{view.scores[opp]}</td>
                </tr>
              </tbody>
            </table>
            <p className="txt-big">{t(`roundWinner.${roundWinnerKey(view)}`)}</p>
            {tiebreakNext && (
              <p className="tiebreak-note" data-testid="tiebreak-next">
                {t('roundResult.tiebreakNext')}
              </p>
            )}
          </div>
        </div>
      }
      controls={
        <Button variant="primary" className="btn--big" onClick={() => ctl.advance()} data-testid="round-continue">
          {finished ? t('roundResult.toDuelResult') : t('roundResult.continue')}
        </Button>
      }
    />
  );
}
