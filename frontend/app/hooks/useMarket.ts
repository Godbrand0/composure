'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import type { MarketState, DeviationLevel } from '../types/game';
import type { LevelConfig } from '../data/levels';
import { buildInitialMarket, tickMarket, applyEventToMarket } from '../engine/marketEngine';

const TICK_INTERVAL = 2000;

export function useMarket(level: LevelConfig | null, deviationLevel: DeviationLevel, active: boolean) {
  const [market, setMarket] = useState<MarketState | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const deviationRef = useRef(deviationLevel);
  deviationRef.current = deviationLevel;

  useEffect(() => {
    if (!level) {
      setMarket(null);
      return;
    }
    setMarket(buildInitialMarket(level));
  }, [level]);

  useEffect(() => {
    if (!active || !level) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(() => {
      setMarket(prev => {
        if (!prev || !level) return prev;
        return tickMarket(prev, level, deviationRef.current);
      });
    }, TICK_INTERVAL);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [active, level]);

  const applyEvent = useCallback((eventType: string, params: Record<string, unknown>) => {
    setMarket(prev => {
      if (!prev) return prev;
      return applyEventToMarket(prev, eventType, params);
    });
  }, []);

  const unfreezeMarket = useCallback(() => {
    setMarket(prev => prev ? { ...prev, isFeedFrozen: false } : prev);
  }, []);

  return { market, applyEvent, unfreezeMarket };
}
