import { useCallback, useEffect, useState } from 'react';

export interface UseTourOptions {
  initialOpen?: boolean;
  initialStep?: number;
  stepCount?: number;
}

export function useTour(options: UseTourOptions | boolean = {}) {
  const resolvedOptions = typeof options === 'boolean'
    ? { initialOpen: options }
    : options;
  const initialOpen = resolvedOptions.initialOpen ?? false;
  const initialStep = resolvedOptions.initialStep ?? 0;
  const stepCount = resolvedOptions.stepCount;

  const clampStep = useCallback((index: number) => {
    const lowerBound = 0;
    const upperBound = typeof stepCount === 'number' && stepCount > 0
      ? stepCount - 1
      : Number.MAX_SAFE_INTEGER;
    if (!Number.isFinite(index)) return lowerBound;
    return Math.min(Math.max(Math.trunc(index), lowerBound), upperBound);
  }, [stepCount]);

  const [open, setOpen] = useState(initialOpen);
  const [step, setStep] = useState(() => clampStep(initialStep));

  const start = useCallback(() => {
    setStep(clampStep(initialStep));
    setOpen(true);
  }, [clampStep, initialStep]);

  const reset = useCallback(() => {
    setStep(clampStep(initialStep));
  }, [clampStep, initialStep]);

  const next = useCallback(() => {
    setStep((value) => clampStep(value + 1));
  }, [clampStep]);

  const prev = useCallback(() => {
    setStep((value) => clampStep(value - 1));
  }, [clampStep]);

  const goTo = useCallback((index: number) => {
    setStep(clampStep(index));
  }, [clampStep]);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    setStep((value) => clampStep(value));
  }, [clampStep]);

  return { open, step, start, reset, next, prev, goTo, close };
}

export function useTourSeen(key: string, seenValue = 'seen') {
  const storageKey = `react-tour-pro:${key}`;

  const readSeen = useCallback(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(storageKey) === seenValue;
    } catch {
      return false;
    }
  }, [storageKey, seenValue]);

  const [seen, setSeen] = useState(readSeen);

  useEffect(() => {
    setSeen(readSeen());

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== storageKey) return;

      let storageAreaMatches = false;
      try {
        storageAreaMatches = event.storageArea === window.localStorage;
      } catch {
        storageAreaMatches = false;
      }

      if (storageAreaMatches) {
        setSeen(event.newValue === seenValue);
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [readSeen, seenValue, storageKey]);

  const markSeen = useCallback(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(storageKey, seenValue);
      } catch {
        // Storage may be unavailable in private contexts or SSR-like environments.
      }
    }
    setSeen(true);
  }, [storageKey, seenValue]);

  return [seen, markSeen] as const;
}
