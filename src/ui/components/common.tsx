import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useI18n, LANGS, type Lang } from '../../i18n/i18n';
import { useSettings } from '../../settings/settings';
import { assetUrl, type AssetId } from '../../assets/registry';
import { audio } from '../../audio/AudioManager';

type BtnVariant = 'primary' | 'secondary' | 'choice' | 'ghost' | 'danger';

export function Button({
  variant = 'secondary',
  selected,
  children,
  className = '',
  onClick,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; selected?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      className={`btn btn--${variant} ${selected ? 'is-selected' : ''} ${className}`}
      aria-pressed={variant === 'choice' ? !!selected : undefined}
      onClick={(e) => {
        audio.playSfx('sfx_ui_tap');
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </button>
  );
}

/** Imagen del registro centralizado. `alt` describe el placeholder/recurso. */
export function Asset({ id, className = '', alt, style }: { id: AssetId; className?: string; alt?: string; style?: React.CSSProperties }) {
  return <img src={assetUrl(id)} alt={alt ?? ''} className={`asset ${className}`} draggable={false} style={style} />;
}

export function LanguageSelector() {
  const { settings, update } = useSettings();
  const { t } = useI18n();
  return (
    <div className="lang-selector" role="group" aria-label={t('menu.language')}>
      {LANGS.map((l: Lang) => (
        <button
          key={l}
          type="button"
          className={`chip ${settings.lang === l ? 'is-selected' : ''}`}
          aria-pressed={settings.lang === l}
          onClick={() => update({ lang: l })}
          lang={l}
        >
          {t(`lang.${l}`)}
        </button>
      ))}
    </div>
  );
}

export function SoundToggle() {
  const { settings, update } = useSettings();
  const { t } = useI18n();
  return (
    <button
      type="button"
      className="icon-btn"
      onClick={() => update({ muted: !settings.muted })}
      aria-label={settings.muted ? t('settings.unmute') : t('settings.mute')}
      title={settings.muted ? t('settings.unmute') : t('settings.mute')}
    >
      <img src={assetUrl(settings.muted ? 'ui.icon_sound_off' : 'ui.icon_sound_on')} alt="" />
    </button>
  );
}

export function Screen({ title, children, onBack, bg = 'bg.title' }: { title?: string; children: ReactNode; onBack?: () => void; bg?: AssetId }) {
  const { t } = useI18n();
  return (
    <div className="screen" style={{ backgroundImage: `url(${assetUrl(bg)})` }}>
      <div className="screen__top">
        {onBack ? (
          <button type="button" className="link-btn" onClick={onBack}>
            ← {t('menu.back')}
          </button>
        ) : (
          <span />
        )}
        <SoundToggle />
      </div>
      {title && <h1 className="screen__title">{title}</h1>}
      <div className="screen__body">{children}</div>
    </div>
  );
}
