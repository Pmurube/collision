import { Component, type ReactNode } from 'react';
import { translate, type Lang } from '../i18n/i18n';

/** Si algo falla en la interfaz, muestra un mensaje y permite volver al menú (nunca una pantalla en blanco). */
export class ErrorBoundary extends Component<{ lang: Lang; onReset: () => void; children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error) {
    console.error('[COLLISION] Error de interfaz:', error);
  }
  render() {
    if (this.state.error) {
      return (
        <div className="screen screen--error" role="alert">
          <p>{translate(this.props.lang, 'errors.generic')}</p>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              this.setState({ error: null });
              this.props.onReset();
            }}
          >
            {translate(this.props.lang, 'menu.menu')}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
