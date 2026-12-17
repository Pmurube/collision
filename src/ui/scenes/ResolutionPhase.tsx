import { useEffect, useState } from 'react';
import { useI18n } from '../../i18n/i18n';
import { useAudio } from '../../audio/AudioProvider';
import { randomPhrase } from '../../content/phrases';
import type { MatchController } from '../../game/MatchController';
import type { PlayerView } from '../../engine/view';
import { Asset } from '../components/common';
import { characterAsset } from '../../assets/registry';
import { useSequence } from '../../animation/useSequence';
import { TIMINGS } from '../../animation/timings';
import { PhaseLayout, WatchControls } from './PhaseLayout';
import { TopDownStage } from './stages';
import { ownChar, ownSide, rivalChar, rivalSide } from './helpers';

export function roundWinnerKey(view: PlayerView): 'you' | 'rival' | 'both' | 'none' {
  const p = view.resolution!.points;
  const you = p[view.viewer] === 1;
  const rival = p[view.opponent] === 1;
  return you && rival ? 'both' : you ? 'you' : rival ? 'rival' : 'none';
}

/**
 * FASE 4 · LA RESOLUCIÓN — ORDEN OBLIGATORIO:
 *  paso 0: movimientos definitivos · paso 1: choque/esquiva · paso 2: misiones · paso 3: ganadores
 *  → después el controlador actualiza el marcador (ROUND_RESULT).
 * Todo se cuenta en la zona de animación; el panel de acción solo tiene "Saltar".
 */
export function ResolutionPhase({ view, ctl }: { view: PlayerView; ctl: MatchController }) {
  const { t } = useI18n();
  const { audio, say } = useAudio();
  const res = view.resolution!;
  const me = view.viewer;
  const opp = view.opponent;
  const seq = useSequence(TIMINGS.resolution, true, () => ctl.advance());
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setMoving(true), 60);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    const s = seq.step;
    if (s === 0) {
      const rivalSwitched = res.finalActions[opp] === 'SWITCH';
      const ownSwitched = res.finalActions[me] === 'SWITCH';
      if (rivalSwitched || ownSwitched) audio.playSfx('sfx_switch');
      if (rivalSwitched) say('rival', rivalChar(view), randomPhrase('switch').id, 2000);
      else if (ownSwitched) say('you', ownChar(view), randomPhrase('switch').id, 2000);
      else say('rival', rivalChar(view), randomPhrase('keep').id, 2000);
    }
    if (s === 1) {
      audio.playSfx(res.collided ? 'sfx_collision' : 'sfx_dodge');
      say('you', ownChar(view), randomPhrase(res.collided ? 'collision' : 'dodge').id, 1800);
    }
    if (s === 2) audio.playSfx('sfx_reveal');
    if (s === 3) {
      const w = roundWinnerKey(view);
      audio.playSfx(w === 'you' || w === 'both' ? 'sfx_victory' : 'sfx_defeat');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seq.step]);

  const actionLine = (who: 'you' | 'rival') => {
    const p = who === 'you' ? me : opp;
    return t(who === 'you' ? 'resolution.youWent' : 'resolution.rivalWent', {
      action: t(`action.${res.finalActions[p]}`),
      dir: t(`dir.${res.finalDirections[p]}`),
    });
  };

  const cutIns = [
    res.finalActions[me] === 'SWITCH' ? characterAsset(ownChar(view), 'back_switch') : null,
    res.finalActions[opp] === 'SWITCH' ? characterAsset(rivalChar(view), 'front_switch') : null,
  ].filter(Boolean) as string[];

  return (
    <PhaseLayout
      scene={
        <div className="resolution-scene">
          <TopDownStage
            ownCharacter={ownChar(view)}
            rivalCharacter={rivalChar(view)}
            ownStart={ownSide(view, res.feints[me])}
            rivalStart={rivalSide(view, res.feints[opp])}
            ownEnd={ownSide(view, res.finalDirections[me])}
            rivalEnd={rivalSide(view, res.finalDirections[opp])}
            moving={moving}
            collided={res.collided}
          >
            <div className="stage-label">{t('resolution.cenitalLabel')}</div>
            {seq.step === 0 && cutIns.length > 0 && (
              <div className="cut-ins">
                {cutIns.map((src) => (
                  <img key={src} src={src} alt="Cambio brusco" className="cut-in anim-slide-in" />
                ))}
              </div>
            )}
            {seq.step >= 1 && (
              <>
                <Asset id={res.collided ? 'fx.impact' : 'fx.dodge'} className={`fx-result ${res.collided ? 'fx-result--impact' : ''} anim-slam`} />
                <Asset id={res.collided ? 'fx.sfx_don' : 'fx.sfx_zuba'} className="ono ono--center anim-slam" />
                {res.collided && <Asset id="fx.particles" className="fx-layer fx-particles" />}
                <div className={`result-banner ${res.collided ? 'result-banner--hit' : 'result-banner--dodge'} anim-slam`} data-testid="physical-result">
                  {t(res.collided ? 'resolution.collision' : 'resolution.dodge')}
                </div>
              </>
            )}
            {seq.step >= 3 && res.points[opp] === 0 && (
              <img className="surprise anim-pop" src={characterAsset(rivalChar(view), 'surprise')} alt="Sorpresa del rival" />
            )}
          </TopDownStage>
          <ol className="resolution-log" data-testid="resolution-log">
            <li className="anim-fade">
              <span className="log-label">{t('resolution.finalMoves')}</span>
              <span>
                <span className="tag tag--you">{t('speaker.you')}</span> {actionLine('you')}
              </span>
              <span>
                <span className="tag tag--rival">{t('speaker.rival')}</span> {actionLine('rival')}
              </span>
            </li>
            {seq.step >= 2 && (
              <li className="anim-fade" data-testid="goals-revealed">
                <span className="log-label">{t('resolution.goalsRevealed')}</span>
                <span>
                  {t('resolution.yourGoal')}: <b>{t(`goal.${view.ownGoal}`)}</b> → {t(res.achieved[me] ? 'resolution.achieved' : 'resolution.failed')}
                </span>
                <span>
                  {t('resolution.rivalGoal')}: <b>{t(`goal.${view.opponentGoal}`)}</b> → {t(res.achieved[opp] ? 'resolution.achieved' : 'resolution.failed')}
                </span>
              </li>
            )}
            {seq.step >= 3 && (
              <li className="anim-fade log-winner">
                <b>{t(`roundWinner.${roundWinnerKey(view)}`)}</b>
              </li>
            )}
          </ol>
        </div>
      }
      controls={<WatchControls label={t('action.watching')} skipLabel={t('action.skip')} onSkip={seq.skip} />}
    />
  );
}
