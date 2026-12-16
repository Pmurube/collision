import { useEffect, useState, useSyncExternalStore } from 'react';
import { LocalMatchController } from '../../game/LocalMatchController';
import type { MatchController } from '../../game/MatchController';
import type { Difficulty } from '../../ai/types';
import type { TargetScore } from '../../engine/types';
import { useI18n } from '../../i18n/i18n';
import { useAudio } from '../../audio/AudioProvider';
import { ScoreBoard } from '../components/ScoreBoard';
import { TimerBar } from '../components/TimerBar';
import { ObjectivePhase } from '../scenes/ObjectivePhase';
import { DeclarationPhase } from '../scenes/DeclarationPhase';
import { FeintPhase } from '../scenes/FeintPhase';
import { FinalPhase } from '../scenes/FinalPhase';
import { ResolutionPhase } from '../scenes/ResolutionPhase';
import { RoundResultPhase } from '../scenes/RoundResultPhase';
import { DuelResultPhase } from '../scenes/DuelResultPhase';

export interface GameConfig {
  difficulty: Difficulty;
  targetScore: TargetScore;
}

/** Semilla opcional para reproducir partidas: añade ?seed=1234 a la URL. */
function seedFromUrl(): number | undefined {
  try {
    const raw = new URLSearchParams(window.location.search).get('seed');
    const n = raw === null ? NaN : Number(raw);
    return Number.isFinite(n) ? n : undefined;
  } catch {
    return undefined;
  }
}

export function GameScreen({ config, onMenu }: { config: GameConfig; onMenu: () => void }) {
  const [game, setGame] = useState<{ id: number; ctl: MatchController } | null>(null);
  const [round, setRound] = useState(0);

  useEffect(() => {
    // Aquí se elegirá en el futuro entre controlador local y remoto (online).
    const ctl = new LocalMatchController({ ...config, seed: seedFromUrl() });
    setGame({ id: round, ctl });
    return () => ctl.dispose();
  }, [config, round]);

  if (!game) return null;
  return <Match key={game.id} ctl={game.ctl} onPlayAgain={() => setRound((r) => r + 1)} onMenu={onMenu} />;
}

function Match({ ctl, onPlayAgain, onMenu }: { ctl: MatchController; onPlayAgain: () => void; onMenu: () => void }) {
  const { t } = useI18n();
  const { audio, clearSubtitle } = useAudio();
  const { view, timing } = useSyncExternalStore(ctl.subscribe, ctl.getSnapshot, ctl.getSnapshot);
  const phase = view.phase;

  useEffect(() => {
    if (phase === 'OBJECTIVE' || phase === 'DECLARATION' || phase === 'FEINT' || phase === 'FINAL_DECISION') audio.playMusic('mus_tension');
    if (phase === 'RESOLUTION' || phase === 'ROUND_RESULT') audio.playMusic('mus_resolution');
  }, [phase, audio]);

  useEffect(() => () => clearSubtitle(), [clearSubtitle]);

  const key = `${view.roundIndex}-${phase}`;
  let content;
  switch (phase) {
    case 'OBJECTIVE':
      content = <ObjectivePhase key={key} view={view} ctl={ctl} />;
      break;
    case 'DECLARATION':
      content = <DeclarationPhase key={key} view={view} ctl={ctl} />;
      break;
    case 'FEINT':
      content = <FeintPhase key={key} view={view} ctl={ctl} />;
      break;
    case 'FINAL_DECISION':
      content = <FinalPhase key={key} view={view} ctl={ctl} timing={timing} />;
      break;
    case 'RESOLUTION':
      content = <ResolutionPhase key={key} view={view} ctl={ctl} />;
      break;
    case 'ROUND_RESULT':
      content = <RoundResultPhase key={key} view={view} ctl={ctl} />;
      break;
    case 'DUEL_RESULT':
      content = <DuelResultPhase key={key} view={view} onPlayAgain={onPlayAgain} onMenu={onMenu} />;
      break;
  }

  return (
    <div className={`game game--${phase.toLowerCase()}`} data-phase={phase}>
      <ScoreBoard view={view} />
      <div className="phase-head">
        <span className="phase-head__name" data-testid="phase-name">{t(`phase.${phase}`)}</span>
        <TimerBar key={timing ? `${timing.phase}-${timing.deadline}` : 'none'} timing={timing} now={ctl.now} />
      </div>
      {content}
    </div>
  );
}
