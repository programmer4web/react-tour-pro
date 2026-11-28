import { useCallback, useEffect, useRef, useState } from 'react';

export function useTour(initialOpen = false) {
  const [open, setOpen] = useState(initialOpen);
  const [step, setStep] = useState(0);
  const start = useCallback(() => { setStep(0); setOpen(true); }, []);
  const next = useCallback(() => setStep((value) => value + 1), []);
  const prev = useCallback(() => setStep((value) => Math.max(0, value - 1)), []);
  const goTo = useCallback((index: number) => setStep(Math.max(0, index)), []);
  const close = useCallback(() => setOpen(false), []);
  return { open, step, start, next, prev, goTo, close };
}

export function useTourSeen(key: string, seenValue = 'seen') {
  const storageKey = `react-tour-pro:${key}`;
  const [seen, setSeen] = useState(() => {
    if (typeof window === 'undefined') return false;
    try { return window.localStorage.getItem(storageKey) === seenValue; } catch { return false; }
  });
  const ref = useRef(seen);
  const markSeen = useCallback(() => {
    if (typeof window === 'undefined') return;
    try { window.localStorage.setItem(storageKey, seenValue); } catch { /* storage unavailable */ }
    ref.current = true;
    setSeen(true);
  }, [storageKey, seenValue]);
  useEffect(() => { ref.current = seen; }, [seen]);
  return [seen, markSeen] as const;
}
