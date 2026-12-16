/**
 * ESCENARIOS VISUALES
 * Las posiciones en pantalla salen SIEMPRE de animation/camera.ts (screenSide), nunca de invertir imágenes.
 */
import type { CSSProperties, ReactNode } from 'react';
import { characterAsset, assetUrl, type CharacterPose } from '../../assets/registry';
import type { CharacterKey } from '../../content/characters';

export interface StageFigure {
  character: CharacterKey;
  pose: CharacterPose;
  /** -1 = izquierda de pantalla, 0 = centro, 1 = derecha de pantalla. */
  side: number;
  label?: ReactNode;
  /** Muestra la estela de movimiento lateral (efecto fx.motion). */
  trail?: boolean;
}

function Trail({ side }: { side: number }) {
  if (side === 0) return null;
  // La estela es un EFECTO (no un personaje): se dibuja hacia la derecha y se refleja para la izquierda.
  return <img className="figure__trail" src={assetUrl('fx.motion')} alt="" style={{ transform: `translateY(-50%) scaleX(${side > 0 ? 1 : -1})`, [side > 0 ? 'right' : 'left']: '60%' }} />;
}

/** Tercera persona, ligeramente elevada: propio de espaldas delante, rival de frente al fondo. */
export function StreetStage({
  own,
  rival,
  speedlines = false,
  shake = false,
  walking = false,
  children,
}: {
  own: StageFigure;
  rival: StageFigure;
  speedlines?: boolean;
  shake?: boolean;
  walking?: boolean;
  children?: ReactNode;
}) {
  const ownStyle: CSSProperties = { left: `${50 + own.side * 24}%` };
  const rivalStyle: CSSProperties = { left: `${50 + rival.side * 16}%` };
  return (
    <div className={`stage stage--street ${shake ? 'fx-shake' : ''}`} style={{ backgroundImage: `url(${assetUrl('bg.street_main')})` }}>
      <div className={`figure figure--rival ${walking ? 'is-walking' : ''}`} style={rivalStyle} data-testid="rival-figure" data-side={rival.side}>
        {rival.trail && <Trail side={rival.side} />}
        <img src={characterAsset(rival.character, rival.pose)} alt={`${rival.character} ${rival.pose}`} draggable={false} />
        {rival.label && <div className="figure__label">{rival.label}</div>}
      </div>
      <div className={`figure figure--own ${walking ? 'is-walking' : ''}`} style={ownStyle} data-testid="own-figure" data-side={own.side}>
        {own.trail && <Trail side={own.side} />}
        <img src={characterAsset(own.character, own.pose)} alt={`${own.character} ${own.pose}`} draggable={false} />
        {own.label && <div className="figure__label">{own.label}</div>}
      </div>
      {speedlines && <img className="fx-layer fx-speedlines" src={assetUrl('fx.speedlines')} alt="" />}
      {children}
    </div>
  );
}

/** Vista cenital para verificar el choque. */
export function TopDownStage({
  ownCharacter,
  rivalCharacter,
  ownStart,
  rivalStart,
  ownEnd,
  rivalEnd,
  moving,
  collided,
  children,
}: {
  ownCharacter: CharacterKey;
  rivalCharacter: CharacterKey;
  ownStart: number;
  rivalStart: number;
  ownEnd: number;
  rivalEnd: number;
  moving: boolean;
  collided: boolean;
  children?: ReactNode;
}) {
  const ownPos = moving
    ? { left: `${50 + ownEnd * 20}%`, top: collided ? '60%' : '8%' }
    : { left: `${50 + ownStart * 10}%`, top: '86%' };
  const rivalPos = moving
    ? { left: `${50 + rivalEnd * 20}%`, top: collided ? '40%' : '92%' }
    : { left: `${50 + rivalStart * 10}%`, top: '14%' };
  return (
    <div className="stage stage--top" style={{ backgroundImage: `url(${assetUrl('bg.street_top')})` }}>
      <img className="token token--rival" src={characterAsset(rivalCharacter, 'top')} alt="rival top" style={rivalPos} data-testid="rival-token" />
      <img className="token token--own" src={characterAsset(ownCharacter, 'top')} alt="own top" style={ownPos} data-testid="own-token" />
      {children}
    </div>
  );
}
