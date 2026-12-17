import { useAudio } from '../../audio/AudioProvider';
import { useI18n } from '../../i18n/i18n';

/**
 * Subtítulos de las frases de los personajes (la voz es japonesa; el texto, en tu idioma).
 * Se muestran SIEMPRE en la zona de animación, nunca en el panel de acciones.
 */
export function SubtitleBar() {
  const { subtitle } = useAudio();
  const { t } = useI18n();
  return (
    <div className="subtitle" aria-live="polite" data-testid="subtitle">
      {subtitle && (
        <p key={subtitle.id} className={`subtitle__line subtitle__line--${subtitle.speaker}`}>
          <b>{t(`speaker.${subtitle.speaker}`)}</b> {t(`phrases.${subtitle.phraseId}`)}
        </p>
      )}
    </div>
  );
}
