import { useState } from 'react';
import { useI18n } from '../../i18n/i18n';
import { useSettings } from '../../settings/settings';
import { DIFFICULTIES, type Difficulty } from '../../ai/types';
import { BEST_OF_OPTIONS, type BestOf } from '../../engine/types';
import { ONLINE_AVAILABLE } from '../../services/online/RemoteMatchController';
import { Asset, Button, LanguageSelector, Screen } from '../components/common';
import { characterAsset } from '../../assets/registry';
import type { GameConfig } from './GameScreen';

export function TitleScreen({ onPlay, onTutorial, onSettings }: { onPlay: () => void; onTutorial: () => void; onSettings: () => void }) {
  const { t } = useI18n();
  return (
    <Screen>
      <div className="title">
        <Asset id="ui.logo" className="title__logo anim-slam" alt="COLLISION" />
        <h1 className="sr-only">{t('app.title')}</h1>
        <p className="title__tagline">{t('app.tagline')}</p>
        <div className="menu">
          <Button variant="primary" className="btn--big" onClick={onPlay} data-testid="menu-play">{t('menu.play')}</Button>
          <Button onClick={onTutorial} data-testid="menu-tutorial">{t('menu.howToPlay')}</Button>
          <Button onClick={onSettings} data-testid="menu-settings">
            <span className="btn__row">
              <Asset id="ui.icon_settings" className="btn__icon" />
              {t('menu.settings')}
            </span>
          </Button>
        </div>
        <LanguageSelector />
      </div>
    </Screen>
  );
}

export function ModeScreen({ onBot, onBack, onHome }: { onBot: () => void; onBack: () => void; onHome: () => void }) {
  const { t } = useI18n();
  return (
    <Screen title={t('mode.title')} onBack={onBack} onHome={onHome}>
      <div className="menu">
        <button type="button" className="mode-card" onClick={onBot} data-testid="mode-bot">
          <Asset id="ui.icon_bot" className="mode-card__icon" />
          <span>
            <b>{t('mode.vsBot')}</b>
            <small>{t('mode.vsBotDesc')}</small>
          </span>
        </button>
        <button type="button" className="mode-card is-disabled" disabled={!ONLINE_AVAILABLE} aria-disabled="true" data-testid="mode-online">
          <Asset id="ui.icon_online" className="mode-card__icon" />
          <span>
            <b>{t('mode.online')}</b>
            <small>{t('mode.onlineDesc')}</small>
            <em className="badge">{t('mode.comingSoon')}</em>
          </span>
        </button>
      </div>
    </Screen>
  );
}

export function SetupScreen({ onStart, onBack, onHome }: { onStart: (c: GameConfig) => void; onBack: () => void; onHome: () => void }) {
  const { t } = useI18n();
  const [difficulty, setDifficulty] = useState<Difficulty>('NORMAL');
  const [bestOf, setBestOf] = useState<BestOf>(3);
  return (
    <Screen title={t('setup.title')} onBack={onBack} onHome={onHome}>
      <fieldset className="field">
        <legend>{t('setup.difficulty')}</legend>
        <div className="choice-grid choice-grid--three">
          {DIFFICULTIES.map((d) => (
            <Button key={d} variant="choice" selected={difficulty === d} onClick={() => setDifficulty(d)} data-testid={`diff-${d}`}>
              <span className="btn__main">{t(`difficulty.${d}`)}</span>
              <span className="btn__sub">{t(`difficulty.${d}_desc`)}</span>
            </Button>
          ))}
        </div>
      </fieldset>
      <fieldset className="field">
        <legend>{t('setup.format')}</legend>
        <div className="choice-grid choice-grid--two">
          {BEST_OF_OPTIONS.map((n) => (
            <Button key={n} variant="choice" selected={bestOf === n} onClick={() => setBestOf(n)} data-testid={`bestof-${n}`}>
              <span className="btn__main">{t('setup.bestOf', { n })}</span>
              <span className="btn__sub">{t('setup.bestOfDesc', { n })}</span>
            </Button>
          ))}
        </div>
      </fieldset>
      <Button variant="primary" className="btn--big" onClick={() => onStart({ difficulty, bestOf })} data-testid="start">
        {t('setup.start')}
      </Button>
    </Screen>
  );
}

export function SettingsScreen({ onBack, onHome }: { onBack: () => void; onHome: () => void }) {
  const { t } = useI18n();
  const { settings, update } = useSettings();
  const slider = (key: 'master' | 'music' | 'sfx' | 'voice') => (
    <label className="slider" key={key}>
      <span>{t(`settings.${key}`)}</span>
      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(settings[key] * 100)}
        onChange={(e) => update({ [key]: Number(e.target.value) / 100 })}
        data-testid={`vol-${key}`}
      />
      <output>{Math.round(settings[key] * 100)}</output>
    </label>
  );
  return (
    <Screen title={t('settings.title')} onBack={onBack} onHome={onHome}>
      <fieldset className="field">
        <legend>{t('settings.language')}</legend>
        <LanguageSelector />
      </fieldset>
      <fieldset className="field">
        <legend>{t('settings.sound')}</legend>
        <Button variant="choice" selected={!settings.muted} onClick={() => update({ muted: !settings.muted })} data-testid="mute-toggle">
          {settings.muted ? t('settings.soundOff') : t('settings.soundOn')}
        </Button>
        {slider('master')}
        {slider('music')}
        {slider('sfx')}
        {slider('voice')}
        <p className="hint">{t('settings.voiceNote')}</p>
        <p className="hint">{t('settings.audioMissingNote')}</p>
      </fieldset>
      <fieldset className="field">
        <legend>{t('settings.animSpeed')}</legend>
        <div className="choice-grid choice-grid--two">
          <Button variant="choice" selected={settings.animSpeed === 'normal'} onClick={() => update({ animSpeed: 'normal' })}>
            {t('settings.animNormal')}
          </Button>
          <Button variant="choice" selected={settings.animSpeed === 'fast'} onClick={() => update({ animSpeed: 'fast' })}>
            {t('settings.animFast')}
          </Button>
        </div>
      </fieldset>
    </Screen>
  );
}

export function TutorialScreen({ onBack, onHome }: { onBack: () => void; onHome: () => void }) {
  const { t } = useI18n();
  return (
    <Screen title={t('tutorial.title')} onBack={onBack} onHome={onHome}>
      <div className="tutorial">
        <p>{t('tutorial.s1')}</p>
        <ol>
          <li>{t('tutorial.s2')}</li>
          <li>{t('tutorial.s3')}</li>
          <li>{t('tutorial.s4')}</li>
          <li>{t('tutorial.s5')}</li>
        </ol>
        <p className="warn">{t('tutorial.s6')}</p>
        <p>{t('tutorial.s7')}</p>
        <h2>{t('tutorial.directionsTitle')}</h2>
        <div className="tutorial__diagram">
          <div className="tutorial__fig tutorial__fig--rival">
            <span className="arrow-l">⬅ {t('tutorial.theirRight')}</span>
            <img src={characterAsset('blue', 'front_neutral')} alt="Rival de frente" />
            <span className="arrow-r">{t('tutorial.theirLeft')} ➡</span>
          </div>
          <p className="tutorial__caption">{t('tutorial.rivalLabel')}</p>
          <div className="tutorial__fig tutorial__fig--own">
            <span className="arrow-l">⬅ {t('tutorial.yourLeft')}</span>
            <img src={characterAsset('red', 'back_neutral')} alt="Tú de espaldas" />
            <span className="arrow-r">{t('tutorial.yourRight')} ➡</span>
          </div>
          <p className="tutorial__caption">{t('tutorial.ownLabel')}</p>
        </div>
        <p className="rule">{t('tutorial.rule')}</p>
        <p>{t('tutorial.goal')}</p>
      </div>
    </Screen>
  );
}
