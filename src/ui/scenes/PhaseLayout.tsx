import type { ReactNode } from 'react';
import { SubtitleBar } from '../components/SubtitleBar';

/** Estructura común: escena arriba (o izquierda en escritorio), subtítulos y controles siempre visibles. */
export function PhaseLayout({ scene, controls }: { scene: ReactNode; controls: ReactNode }) {
  return (
    <>
      <main className="stage-area">{scene}</main>
      <div className="side-panel">
        <SubtitleBar />
        <section className="controls">{controls}</section>
      </div>
    </>
  );
}
