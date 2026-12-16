import { useEffect, useState } from 'react';
import { useI18n } from '../../i18n/i18n';
import { useAudio } from '../../audio/AudioProvider';
import { randomPhrase } from '../../content/phrases';
import { DIRECTIONS, type Direction } from '../../engine/types';
import type { MatchController } from '../../game/MatchController';
import type { PlayerView } from '../../engine/view';
import { Asset, Button } from '../components/common';
import { useSequence } from '../../animation/useSequence';
import { TIMINGS } from '../../animation/timings';
import { PhaseLayout } from './PhaseLayout';
import { StreetStage } from './stages';
import { DeclarationReminder, FeintInfo } from './infoBits';
import { arrowFor, ownChar, ownFeintPose, ownSide, rivalChar, rivalFeintPose, rivalSide } from './helpers';

/** FASE 2 · EL AMAGO */
export function FeintPhase({ view, ctl }: { view: PlayerView; ctl: MatchController }) {
  const { t } = useI18n();
  const { audio, say } = useAudio();
  const [selected, setSelected] = useState<Direction | null>(null);
  const confirmed = view.ownConfirmed;
  const revealed = view.phaseRevealed;
  const seq = useSequence(TIMINGS.feintReveal, revealed, () => ctl.advance());

  useEffect(() => {
    audio.playSfx('sfx_steps');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!revealed) return;
    if (seq.step === 0) audio.playSfx('sfx_move');
    if (seq.step === 1) say('rival', rivalChar(view), randomPhrase('feint').id, 2600);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealed, seq.step]);

  const confirm = () => {
    if (!selected || confirmed) return;
    if (ctl.confirmFeint(selected)) audio.playSfx('sfx_confirm');
  };

  const ownF = view.own.feint;
  const rivF = view.rival.feint;
  const own = revealed && ownF
    ? { character: ownChar(view), pose: ownFeintPose(ownF), side: ownSide(view, ownF) * 0.6, label: arrowFor(ownSide(view, ownF)), trail: seq.step === 0 }
    : { character: ownChar(view), pose: 'back_walk' as const, side: 0 };
  const rival = revealed && rivF
    ? { character: rivalChar(view), pose: rivalFeintPose(rivF), side: rivalSide(view, rivF) * 0.6, label: arrowFor(rivalSide(view, rivF)), trail: seq.step === 0 }
    : { character: rivalChar(view), pose: 'front_walk' as const, side: 0 };

  return (
    <PhaseLayout
      scene={
        <StreetStage own={own} rival={rival} walking={!revealed}>
          <DeclarationReminder view={view} />
          {revealed && <Asset id="fx.sfx_dododo" className="ono ono--corner anim-slam" />}
        </StreetStage>
      }
      controls={
        !revealed ? (
          <>
            <p className="prompt">{t('feint.prompt')}</p>
            <p className="hint">{t('feint.hint')}</p>
            <div className="choice-grid choice-grid--two">
              {DIRECTIONS.map((d) => (
                <Button
                  key={d}
                  variant="choice"
                  className="btn--direction"
                  selected={selected === d}
                  disabled={confirmed}
                  onClick={() => setSelected(d)}
                  data-testid={`feint-${d}`}
                >
                  <span className="btn__row">
                    {d === 'LEFT' && <Asset id="ui.icon_left" className="btn__icon" />}
                    {t(`direction.${d}`)}
                    {d === 'RIGHT' && <Asset id="ui.icon_right" className="btn__icon" />}
                  </span>
                </Button>
              ))}
            </div>
            {confirmed ? (
              <p className="status" data-testid="waiting">{t('action.waiting')}</p>
            ) : (
              <Button variant="primary" className="btn--big" disabled={!selected} onClick={confirm} data-testid="confirm">
                {selected ? t('action.confirm') : t('action.chooseFirst')}
              </Button>
            )}
          </>
        ) : (
          <>
            <FeintInfo view={view} />
            <Button variant="ghost" onClick={seq.skip} data-testid="skip">{t('action.skip')}</Button>
          </>
        )
      }
    />
  );
}
