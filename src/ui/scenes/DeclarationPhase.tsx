import { useEffect, useState } from 'react';
import { useI18n } from '../../i18n/i18n';
import { useAudio } from '../../audio/AudioProvider';
import { DECLARATION_PHRASE } from '../../content/phrases';
import { DECLARATIONS, type Declaration } from '../../engine/types';
import type { MatchController } from '../../game/MatchController';
import type { PlayerView } from '../../engine/view';
import { Asset, Button } from '../components/common';
import { assetUrl, characterAsset } from '../../assets/registry';
import { useSequence } from '../../animation/useSequence';
import { TIMINGS } from '../../animation/timings';
import { PhaseLayout } from './PhaseLayout';
import { ownChar, rivalChar } from './helpers';

/** FASE 1 · LA DECLARACIÓN */
export function DeclarationPhase({ view, ctl }: { view: PlayerView; ctl: MatchController }) {
  const { t } = useI18n();
  const { audio, say } = useAudio();
  const [selected, setSelected] = useState<Declaration | null>(null);
  const confirmed = view.ownConfirmed;
  const revealed = view.phaseRevealed;
  const seq = useSequence(TIMINGS.declarationReveal, revealed, () => ctl.advance());

  useEffect(() => {
    if (!revealed) return;
    if (seq.step === 0 && view.rival.declaration) {
      audio.playSfx('sfx_reveal');
      say('rival', rivalChar(view), DECLARATION_PHRASE[view.rival.declaration], 2400);
    }
    if (seq.step === 1 && view.own.declaration) say('you', ownChar(view), DECLARATION_PHRASE[view.own.declaration], 2400);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealed, seq.step]);

  const confirm = () => {
    if (!selected || confirmed) return;
    if (ctl.confirmDeclaration(selected)) audio.playSfx('sfx_confirm');
  };

  const rivalBubble = revealed && view.rival.declaration ? t(`declarations.${view.rival.declaration}`) : '?';

  return (
    <PhaseLayout
      scene={
        <div className="stage stage--tension" style={{ backgroundImage: `url(${assetUrl('bg.tension')})` }}>
          <div className={`closeup closeup--rival ${revealed && seq.step >= 1 ? 'is-small' : ''}`}>
            <img src={characterAsset(rivalChar(view), 'closeup')} alt="Primer plano del rival" className="anim-zoom-in" />
            <div className={`bubble ${revealed ? 'anim-pop' : 'bubble--unknown'}`} data-testid="rival-declaration">
              {rivalBubble}
            </div>
          </div>
          {revealed && seq.step >= 1 && view.own.declaration && (
            <div className="closeup closeup--own anim-slide-up">
              <img src={characterAsset(ownChar(view), 'closeup')} alt="Primer plano del protagonista" />
              <div className="bubble bubble--own anim-pop">{t(`declarations.${view.own.declaration}`)}</div>
            </div>
          )}
          {revealed && seq.step === 0 && <Asset id="fx.sfx_don" className="ono ono--corner anim-slam" />}
          {revealed && seq.step === 0 && <Asset id="fx.flash" className="fx-flash anim-pop" />}
          {revealed && seq.step >= 2 && <Asset id="fx.manga_transition" className="fx-layer fx-transition" />}
        </div>
      }
      controls={
        !revealed ? (
          <>
            <p className="prompt">{t('declaration.prompt')}</p>
            <p className="hint">{t('declaration.hint')}</p>
            <div className="choice-grid choice-grid--declarations">
              {DECLARATIONS.map((d) => (
                <Button
                  key={d}
                  variant="choice"
                  selected={selected === d}
                  disabled={confirmed}
                  onClick={() => setSelected(d)}
                  data-testid={`decl-${d}`}
                >
                  «{t(`declarations.${d}`)}»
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
            <div className="reveal-summary">
              <p>
                <span className="tag tag--rival">{t('declaration.rivalSays')}</span> «{t(`declarations.${view.rival.declaration}`)}»
              </p>
              {seq.step >= 1 && (
                <p>
                  <span className="tag tag--you">{t('declaration.youSay')}</span> «{t(`declarations.${view.own.declaration}`)}»
                </p>
              )}
            </div>
            <Button variant="ghost" onClick={seq.skip} data-testid="skip">{t('action.skip')}</Button>
          </>
        )
      }
    />
  );
}
