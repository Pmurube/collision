import { useEffect, useMemo } from 'react';
import { useI18n } from '../../i18n/i18n';
import { useAudio } from '../../audio/AudioProvider';
import { randomPhrase } from '../../content/phrases';
import type { MatchController } from '../../game/MatchController';
import type { PlayerView } from '../../engine/view';
import { Asset, Button } from '../components/common';
import { assetUrl, characterAsset } from '../../assets/registry';
import { PhaseLayout } from './PhaseLayout';
import { ownChar, rivalChar } from './helpers';

/** FASE 0 · EL DESTINO: el humano ve su misión secreta. */
export function ObjectivePhase({ view, ctl }: { view: PlayerView; ctl: MatchController }) {
  const { t } = useI18n();
  const { audio, say } = useAudio();
  const goal = view.ownGoal;
  const phrase = useMemo(() => randomPhrase(goal === 'COLLIDE' ? 'objective_collide' : 'objective_avoid'), [goal]);
  const intro = useMemo(() => randomPhrase('intro'), []);

  useEffect(() => {
    audio.playSfx('sfx_reveal');
    if (view.roundIndex === 1) say('rival', rivalChar(view), intro.id);
    else audio.playVoice(ownChar(view), phrase.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <PhaseLayout
      scene={
        <div className="stage stage--destiny" style={{ backgroundImage: `url(${assetUrl('bg.destiny')})` }}>
          <img className="fx-layer fx-speedlines fx-spin-slow" src={assetUrl('fx.speedlines')} alt="" />
          <Asset id={ownChar(view) === 'red' ? 'char.red.eyes' : 'char.blue.eyes'} className="destiny__eyes anim-zoom-in" alt="Primer plano de ojos propio" />
          <img className="destiny__figure anim-rise" src={characterAsset(ownChar(view), 'back_neutral')} alt="Personaje propio de espaldas" />
          <Asset id="fx.sfx_gogogo" className="destiny__ono anim-pulse" />
          <div className="mission anim-slam">
            <Asset id="ui.mission_badge" className="mission__badge" />
            <div className="mission__label">{t('objective.yourMission')}</div>
            <div className={`mission__goal mission__goal--${goal}`} data-testid="mission-goal">
              {t(`goal.${goal}`)}
            </div>
            <p className="mission__phrase">«{t(`phrases.${phrase.id}`)}»</p>
          </div>
        </div>
      }
      controls={
        <>
          <p className="hint">{t('objective.secretNote')}</p>
          <Button variant="primary" className="btn--big" onClick={() => ctl.acknowledgeObjective()} data-testid="objective-continue">
            {t('objective.continue')}
          </Button>
        </>
      }
    />
  );
}
