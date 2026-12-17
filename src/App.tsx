import { useEffect, useState } from 'react';
import { I18nProvider } from './i18n/i18n';
import { SettingsProvider, useSettings } from './settings/settings';
import { AudioProvider, useAudio } from './audio/AudioProvider';
import { ErrorBoundary } from './ui/ErrorBoundary';
import { ModeScreen, SettingsScreen, SetupScreen, TitleScreen, TutorialScreen } from './ui/screens/MenuScreens';
import { GameScreen, type GameConfig } from './ui/screens/GameScreen';

type Route =
  | { name: 'title' }
  | { name: 'mode' }
  | { name: 'setup' }
  | { name: 'tutorial' }
  | { name: 'settings' }
  | { name: 'game'; config: GameConfig };

function Router() {
  const [route, setRoute] = useState<Route>({ name: 'title' });
  const { settings } = useSettings();
  const { audio } = useAudio();
  const toTitle = () => setRoute({ name: 'title' });

  useEffect(() => {
    if (route.name !== 'game') audio.playMusic('mus_menu');
  }, [route.name, audio]);

  let screen;
  switch (route.name) {
    case 'title':
      screen = (
        <TitleScreen
          onPlay={() => setRoute({ name: 'mode' })}
          onTutorial={() => setRoute({ name: 'tutorial' })}
          onSettings={() => setRoute({ name: 'settings' })}
        />
      );
      break;
    case 'mode':
      screen = <ModeScreen onBot={() => setRoute({ name: 'setup' })} onBack={toTitle} onHome={toTitle} />;
      break;
    case 'setup':
      screen = <SetupScreen onStart={(config) => setRoute({ name: 'game', config })} onBack={() => setRoute({ name: 'mode' })} onHome={toTitle} />;
      break;
    case 'tutorial':
      screen = <TutorialScreen onBack={toTitle} onHome={toTitle} />;
      break;
    case 'settings':
      screen = <SettingsScreen onBack={toTitle} onHome={toTitle} />;
      break;
    case 'game':
      screen = <GameScreen config={route.config} onMenu={toTitle} />;
      break;
  }

  return (
    <ErrorBoundary lang={settings.lang} onReset={toTitle}>
      {screen}
    </ErrorBoundary>
  );
}

function WithLang() {
  const { settings } = useSettings();
  return (
    <I18nProvider lang={settings.lang}>
      <AudioProvider>
        <div className="app">
          <Router />
        </div>
      </AudioProvider>
    </I18nProvider>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <WithLang />
    </SettingsProvider>
  );
}
