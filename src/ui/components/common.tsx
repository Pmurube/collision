import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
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

/** Logotipo pequeño que lleva a la portada. */
export function LogoButton({ onClick }: { onClick: () => void }) {
  const { t } = useI18n();
  return (
    <button type="button" className="logo-btn" onClick={onClick} aria-label={t('menu.home')} title={t('menu.home')} data-testid="logo-home">
      <img src={assetUrl('ui.logo')} alt="COLLISION" draggable={false} />
    </button>
  );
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

/** Ventana de confirmación (accesible con teclado; Escape = cancelar). */
export function ConfirmDialog({
  title,
  body,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: {
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);
  return (
    <div className="dialog-backdrop" onClick={onCancel}>
      <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlg-title" onClick={(e) => e.stopPropagation()} data-testid="confirm-dialog">
        <h2 id="dlg-title">{title}</h2>
        <p>{body}</p>
        <div className="choice-grid choice-grid--two">
          <button ref={cancelRef} type="button" className="btn btn--secondary" onClick={onCancel} data-testid="dialog-cancel">
            {cancelLabel}
          </button>
          <button type="button" className="btn btn--danger" onClick={onConfirm} data-testid="dialog-confirm">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function Screen({
  title,
  children,
  onBack,
  onHome,
  bg = 'bg.title',
}: {
  title?: string;
  children: ReactNode;
  onBack?: () => void;
  onHome?: () => void;
  bg?: AssetId;
}) {
  const { t } = useI18n();
  return (
    <div className="screen" style={{ backgroundImage: `url(${assetUrl(bg)})` }}>
      <div className="screen__top">
        <span className="screen__nav">
          {onHome && <LogoButton onClick={onHome} />}
          {onBack && (
            <button type="button" className="link-btn" onClick={onBack}>
              ← {t('menu.back')}
            </button>
          )}
        </span>
        <SoundToggle />
      </div>
      {title && <h1 className="screen__title">{title}</h1>}
      <div className="screen__body">{children}</div>
    </div>
  );
}
