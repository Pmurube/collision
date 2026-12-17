import { useEffect, useMemo } from 'react';
import { useI18n } from '../../i18n/i18n';
import { useAudio } from '../../audio/AudioProvider';
import { randomPhrase } from '../../content/phrases';
import type { PlayerView } from '../../engine/view';
import { Button } from '../components/common';
import { assetUrl, characterAsset } from '../../assets/registry';
import { PhaseLayout } from './PhaseLayout';
import { ownChar } from './helpers';

/** RESULTADO DEL DUELO */
export function DuelResultPhase({ view, onPlayAgain, onMenu }: { view: PlayerView; onPlayAgain: () => void; onMenu: () => void }) {
  const { t } = useI18n();
  const { audio, say } = useAudio();
  const won = view.winner === view.viewer;
  const reason = view.endReason;
  const phrase = useMemo(() => randomPhrase(won ? 'victory' : reason === 'SCORE' ? 'defeat' : 'timeout'), [won, reason]);

  useEffect(() => {
    audio.playMusic(won ? 'mus_victory' : 'mus_defeat');
    audio.playSfx(won ? 'sfx_victory' : 'sfx_defeat');
    say('you', ownChar(view), phrase.id, 4000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  let title = t(won ? 'duelResult.victory' : 'duelResult.defeat');
  let explain = t(won ? 'duelResult.scoreExplainYou' : 'duelResult.scoreExplainRival');
  if (reason === 'TIMEOUT' && view.timeout) {
    title = t('duelResult.timeoutTitle');
    explain = t('duelResult.timeoutExplain', { phase: t(`phase.${view.timeout.phase}`) });
  } else if (reason === 'FORFEIT') {
    title = t('duelResult.forfeitTitle');
    explain = t('duelResult.forfeitExplain');
  }

  return (
    <PhaseLayout
      scene={
        <div className="stage stage--result" style={{ backgroundImage: `url(${assetUrl(won ? 'bg.victory' : 'bg.defeat')})` }}>
          <img className="result-pose anim-rise" src={characterAsset(ownChar(view), won ? 'victory' : 'defeat')} alt={won ? 'Pose de victoria' : 'Pose de derrota'} />
          <div className="result-head">
            <div className="result-title anim-slam" data-testid="duel-result">
              {title}
            </div>
            <div className="result-info">
              <p data-testid="duel-explain">{explain}</p>
              <p className="final-score">
                {t('duelResult.finalScore')}: <b>{t('hud.you')} {view.scores[view.viewer]}</b> – <b>{view.scores[view.opponent]} {t('hud.rival')}</b>
              </p>
            </div>
          </div>
        </div>
      }
      controls={
        <div className="choice-grid choice-grid--two">
          <Button variant="primary" onClick={onPlayAgain} data-testid="play-again">
            {t('duelResult.playAgain')}
          </Button>
          <Button variant="secondary" onClick={onMenu} data-testid="to-menu">
            {t('duelResult.menu')}
          </Button>
        </div>
      }
    />
  );
}
