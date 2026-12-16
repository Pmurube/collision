import { useEffect, useRef, useState } from 'react';
import type { PhaseTiming } from '../../game/MatchController';
import { useI18n } from '../../i18n/i18n';
import { audio } from '../../audio/AudioManager';

/** Barra y cuenta atrás. Solo visual: quien decide el tiempo agotado es el controlador. */
export function TimerBar({ timing, now, big = false }: { timing: PhaseTiming | null; now: () => number; big?: boolean }) {
  const { t } = useI18n();
  const [remaining, setRemaining] = useState(timing ? timing.deadline - now() : 0);
  const lastBeep = useRef<number | null>(null);

  useEffect(() => {
    if (!timing) return;
    const tick = () => {
      const r = Math.max(0, timing.deadline - now());
      setRemaining(r);
      const s = Math.ceil(r / 1000);
      if (s <= 3 && s > 0 && lastBeep.current !== s) {
        lastBeep.current = s;
        audio.playSfx('sfx_countdown');
      }
    };
    tick();
    const id = setInterval(tick, 100);
    return () => clearInterval(id);
  }, [timing, now]);

  if (!timing) return <div className="timer timer--idle" aria-hidden="true" />;
  const secs = Math.ceil(remaining / 1000);
  const pct = Math.max(0, Math.min(100, (remaining / timing.durationMs) * 100));
  const urgent = secs <= 3;
  return (
    <div className={`timer ${urgent ? 'is-urgent' : ''}`} role="timer" aria-label={t('hud.timeLeft')}>
      <div className="timer__bar" style={{ width: `${pct}%` }} />
      <span className={`timer__secs ${big ? 'timer__secs--big' : ''}`} data-testid="timer-seconds">
        {t('hud.seconds', { s: secs })}
      </span>
    </div>
  );
}
