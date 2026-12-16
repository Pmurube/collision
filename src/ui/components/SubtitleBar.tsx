import { useAudio } from '../../audio/AudioProvider';
import { useI18n } from '../../i18n/i18n';

/** Subtítulos siempre visibles, en el idioma de la interfaz (la voz es japonesa). */
export function SubtitleBar() {
  const { subtitle } = useAudio();
  const { t } = useI18n();
  return (
    <div className="subtitle" aria-live="polite">
      {subtitle && (
        <p key={subtitle.id} className={`subtitle__line subtitle__line--${subtitle.speaker}`}>
          <b>{t(`speaker.${subtitle.speaker}`)}:</b> {t(`phrases.${subtitle.phraseId}`)}
        </p>
      )}
    </div>
  );
}
