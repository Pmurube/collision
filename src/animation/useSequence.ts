import { useCallback, useEffect, useRef, useState } from 'react';
import { useSettings } from '../settings/settings';
import { FAST_FACTOR, SKIP_FACTOR } from './timings';

/**
 * Secuencia de pasos de animación. Devuelve el paso actual (0..n). Al llegar a n llama a onDone una sola vez.
 * - `skip()` acelera los pasos restantes, nunca los reordena ni los salta.
 * - Si `active` es false, no avanza (p. ej. mientras se espera a que ambos confirmen).
 */
export function useSequence(durations: readonly number[], active: boolean, onDone?: () => void) {
  const { settings } = useSettings();
  const [step, setStep] = useState(0);
  const [skipTick, setSkipTick] = useState(0);
  const factor = useRef(settings.animSpeed === 'fast' ? FAST_FACTOR : 1);
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const skip = useCallback(() => {
    factor.current = SKIP_FACTOR;
    setSkipTick((x) => x + 1);
  }, []);

  useEffect(() => {
    if (!active) return;
    if (step >= durations.length) {
      if (!doneRef.current) {
        doneRef.current = true;
        onDoneRef.current?.();
      }
      return;
    }
    const t = setTimeout(() => setStep((s) => s + 1), Math.max(16, durations[step] * factor.current));
    return () => clearTimeout(t);
  }, [active, step, skipTick, durations]);

  return { step, skip, done: step >= durations.length, skipping: factor.current === SKIP_FACTOR };
}
