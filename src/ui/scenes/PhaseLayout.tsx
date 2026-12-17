import type { ReactNode } from 'react';
import { SubtitleBar } from '../components/SubtitleBar';

/**
 * Estructura común de cada fase:
 *  - ZONA DE ANIMACIÓN: la escena + las frases de los personajes (subtítulos).
 *  - PANEL DE ACCIÓN: solo lo que el jugador puede hacer (elegir, confirmar, saltar, continuar).
 */
export function PhaseLayout({ scene, controls }: { scene: ReactNode; controls: ReactNode }) {
  return (
    <>
      <main className="stage-area">
        <div className="scene">{scene}</div>
        <SubtitleBar />
      </main>
      <section className="action" data-testid="action-panel">
        {controls}
      </section>
    </>
  );
}

/** Panel de acción mientras solo hay que mirar (con "Saltar" para acelerar). */
export function WatchControls({ label, skipLabel, onSkip }: { label: string; skipLabel: string; onSkip: () => void }) {
  return (
    <div className="watch">
      <p className="watch__label">{label}</p>
      <button type="button" className="btn btn--ghost" onClick={onSkip} data-testid="skip">
        {skipLabel}
      </button>
    </div>
  );
}
