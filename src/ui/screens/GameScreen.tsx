import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { LocalMatchController } from '../../game/LocalMatchController';
import type { MatchController } from '../../game/MatchController';
import type { Difficulty } from '../../ai/types';
import type { BestOf } from '../../engine/types';
import { useI18n } from '../../i18n/i18n';
import { useAudio } from '../../audio/AudioProvider';
import { GameTopBar } from '../components/GameTopBar';
import { StatusPanel } from '../components/StatusPanel';
import { RoundCard } from '../components/RoundCard';
import { ConfirmDialog } from '../components/common';
import { ObjectivePhase } from '../scenes/ObjectivePhase';
import { DeclarationPhase } from '../scenes/DeclarationPhase';
import { FeintPhase } from '../scenes/FeintPhase';
import { FinalPhase } from '../scenes/FinalPhase';
import { ResolutionPhase } from '../scenes/ResolutionPhase';
import { RoundResultPhase } from '../scenes/RoundResultPhase';
import { DuelResultPhase } from '../scenes/DuelResultPhase';

export interface GameConfig {
  difficulty: Difficulty;
  bestOf: BestOf;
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

type ExitIntent = null | 'forfeit' | 'home';

/**
 * PANTALLA DEL DUELO — cuatro bloques con una función cada uno:
 *  1. Barra superior: logo, marcador, sonido, salir.
 *  2. Estado: ronda, fase, tiempo y misión.
 *  3. Esta ronda: lo dicho y hecho en la ronda en curso.
 *  4. Escena (animación + frases) y panel de acción (solo decisiones).
 * Escritorio: escena a la izquierda; bloques 1-2-3-acción en la columna derecha.
 * Móvil: barra y estado arriba, escena en medio, acción abajo; "Esta ronda" con el botón ☰.
 */
function Match({ ctl, onPlayAgain, onMenu }: { ctl: MatchController; onPlayAgain: () => void; onMenu: () => void }) {
  const { t } = useI18n();
  const { audio, clearSubtitle } = useAudio();
  const { view, timing } = useSyncExternalStore(ctl.subscribe, ctl.getSnapshot, ctl.getSnapshot);
  const phase = view.phase;
  const finished = phase === 'DUEL_RESULT';
  const [roundOpen, setRoundOpen] = useState(false);
  const [exitIntent, setExitIntent] = useState<ExitIntent>(null);

  useEffect(() => {
    if (phase === 'OBJECTIVE' || phase === 'DECLARATION' || phase === 'FEINT' || phase === 'FINAL_DECISION') audio.playMusic('mus_tension');
    if (phase === 'RESOLUTION' || phase === 'ROUND_RESULT') audio.playMusic('mus_resolution');
  }, [phase, audio]);

  useEffect(() => () => clearSubtitle(), [clearSubtitle]);

  // Si el duelo termina mientras la ventana de abandono está abierta (p. ej. por tiempo), se cierra.
  useEffect(() => {
    if (finished && exitIntent === 'forfeit') setExitIntent(null);
  }, [finished, exitIntent]);

  // Logo: durante el duelo pide confirmación (abandonar = derrota); al terminar, va directo.
  const requestHome = useCallback(() => (finished ? onMenu() : setExitIntent('home')), [finished, onMenu]);
  const cancelExit = useCallback(() => setExitIntent(null), []);
  const confirmExit = () => {
    const intent = exitIntent;
    setExitIntent(null);
    ctl.forfeit();
    if (intent === 'home') onMenu();
  };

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
      <GameTopBar view={view} onHome={requestHome} onExit={() => setExitIntent('forfeit')} />
      <StatusPanel view={view} timing={timing} now={ctl.now} roundOpen={roundOpen} onToggleRound={() => setRoundOpen((o) => !o)} />
      {content}
      <RoundCard view={view} open={roundOpen} onClose={() => setRoundOpen(false)} />
      {exitIntent && (
        <ConfirmDialog
          title={t('exit.title')}
          body={t('exit.body')}
          confirmLabel={t('exit.confirm')}
          cancelLabel={t('exit.cancel')}
          onConfirm={confirmExit}
          onCancel={cancelExit}
        />
      )}
    </div>
  );
}
