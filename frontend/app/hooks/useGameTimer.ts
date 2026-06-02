'use client';
import { useEffect, useRef, useState, useCallback } from 'react';

export function useGameTimer(durationSeconds: number, active: boolean, onComplete: () => void) {
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const reset = useCallback(() => {
    setElapsed(0);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!active) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    setElapsed(0);
    intervalRef.current = setInterval(() => {
      setElapsed(prev => {
        const next = prev + 1;
        if (next >= durationSeconds) {
          clearInterval(intervalRef.current!);
          intervalRef.current = null;
          onCompleteRef.current();
          return durationSeconds;
        }
        return next;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [active, durationSeconds]);

  const remaining = Math.max(durationSeconds - elapsed, 0);

  return {
    elapsed,
    remaining,
    progress: durationSeconds > 0 ? elapsed / durationSeconds : 0,
    reset,
  };
}
