import { useEffect, useState } from 'react';
import { useI18n } from '../../i18n/i18n';
import { useAudio } from '../../audio/AudioProvider';
import { randomPhrase } from '../../content/phrases';
import { applyFinalAction, collides } from '../../engine/rules';
import { FINAL_ACTIONS, type FinalAction } from '../../engine/types';
import type { MatchController, PhaseTiming } from '../../game/MatchController';
import type { PlayerView } from '../../engine/view';
import { Asset, Button } from '../components/common';
import { characterAsset } from '../../assets/registry';
import { useSequence } from '../../animation/useSequence';
import { TIMINGS } from '../../animation/timings';
import { PhaseLayout } from './PhaseLayout';
import { StreetStage } from './stages';
import { arrowFor, ownChar, ownFeintPose, ownSide, rivalChar, rivalFeintPose, rivalSide } from './helpers';

function BigCountdown({ timing, now }: { timing: PhaseTiming | null; now: () => number }) {
  const [secs, setSecs] = useState(timing ? Math.ceil((timing.deadline - now()) / 1000) : 0);
  useEffect(() => {
    if (!timing) return;
    const id = setInterval(() => setSecs(Math.max(0, Math.ceil((timing.deadline - now()) / 1000))), 100);
    return () => clearInterval(id);
  }, [timing, now]);
  if (!timing) return null;
  return (
    <div key={secs} className="countdown-big anim-tick" aria-hidden="true">
      {secs}
    </div>
  );
}

/** FASE 3 · EL ÚLTIMO SEGUNDO */
export function FinalPhase({ view, ctl, timing }: { view: PlayerView; ctl: MatchController; timing: PhaseTiming | null }) {
  const { t } = useI18n();
  const { audio, say } = useAudio();
  const [selected, setSelected] = useState<FinalAction | null>(null);
  const confirmed = view.ownConfirmed;
  const revealed = view.phaseRevealed;
  useSequence(TIMINGS.finalReveal, revealed, () => ctl.advance());

  useEffect(() => {
    say('rival', rivalChar(view), randomPhrase('final').id, 2600);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ownF = view.own.feint!;
  const rivF = view.rival.feint!;
  const confirm = () => {
    if (!selected || confirmed) return;
    if (ctl.confirmFinal(selected)) audio.playSfx('sfx_confirm');
  };

  return (
    <PhaseLayout
      scene={
        <div className="final-scene">
          <div className="eyes-strip">
            <img className="eyes fx-shake-soft" src={characterAsset(rivalChar(view), 'eyes')} alt="Ojos del rival" />
            <img className="eyes fx-shake-soft" src={characterAsset(ownChar(view), 'eyes')} alt="Ojos propios" />
          </div>
          <StreetStage
            own={{ character: ownChar(view), pose: ownFeintPose(ownF), side: ownSide(view, ownF) * 0.6, label: arrowFor(ownSide(view, ownF)) }}
            rival={{ character: rivalChar(view), pose: rivalFeintPose(rivF), side: rivalSide(view, rivF) * 0.6, label: arrowFor(rivalSide(view, rivF)) }}
            speedlines
            shake={revealed}
          >
            {!revealed && <BigCountdown timing={timing} now={ctl.now} />}
            {revealed && <div className="flash-white" />}
          </StreetStage>
        </div>
      }
      controls={
        <>
          <p className="prompt prompt--urgent">{t('final.prompt')}</p>
          <div className="choice-grid choice-grid--two">
            {FINAL_ACTIONS.map((a) => {
              const dir = applyFinalAction(ownF, a);
              const outcome = collides(dir, rivF) ? 'outcome.collision' : 'outcome.dodge';
              return (
                <Button
                  key={a}
                  variant="choice"
                  className="btn--direction"
                  selected={selected === a}
                  disabled={confirmed || revealed}
                  onClick={() => setSelected(a)}
                  data-testid={`final-${a}`}
                >
                  <span className="btn__main btn__row">
                    <Asset id={a === 'KEEP' ? 'ui.icon_keep' : 'ui.icon_switch'} className="btn__icon" />
                    {t(`action.${a}`)}
                  </span>
                  <span className="btn__sub">
                    {arrowFor(ownSide(view, dir))} {t(a === 'KEEP' ? 'final.keepDesc' : 'final.switchDesc', { dir: t(`dir.${dir}`) })}
                  </span>
                  <span className="btn__sub btn__sub--hint">{t('final.ifRivalKeeps', { outcome: t(outcome) })}</span>
                </Button>
              );
            })}
          </div>
          {confirmed ? (
            <p className="status-msg" data-testid="waiting">{t('action.waiting')}</p>
          ) : (
            <Button variant="primary" className="btn--big" disabled={!selected} onClick={confirm} data-testid="confirm">
              {selected ? t('action.confirm') : t('action.chooseFirst')}
            </Button>
          )}
        </>
      }
    />
  );
}
